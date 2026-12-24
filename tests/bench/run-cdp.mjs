// Dependency-free CDP runner (Node 22+, installed Google Chrome). Usage:
//   python3 -m http.server 8765 &   node tests/bench/run-cdp.mjs [url] [--hide=bg,hud] [--rates=1,4] [--ms=4000]
// Emulates 390x680 @ DPR2 mobile, then runs runCadenceBench at each CPU throttle rate, day and night.
// Compare the 1x vs 4x delta; headless absolute numbers can differ from a real phone.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split("=")[1];
const url = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "http://localhost:8765/";
const rates = arg("rates", "1,4").split(",").map(Number), ms = +arg("ms", 4000), hide = arg("hide", "").split(",").filter(Boolean);
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 9333 + Math.floor(Math.random() * 500);
const profile = mkdtempSync(join(tmpdir(), "bench-"));
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--disable-background-timer-throttling", "about:blank"], { stdio: "ignore" });
const sleep = (t) => new Promise((r) => setTimeout(r, t));
try {
  let target;
  for (let i = 0; i < 40 && !target; i++) { await sleep(250); try { target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json(); } catch {} }
  if (!target) throw new Error("Chrome CDP not reachable");
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });
  const evalJs = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? "eval error"); return r.result.value; };
  await send("Page.enable");
  await send("Page.setBypassCSP", { enabled: true }); // harness only: lets --hide inject <style> on builds that carry the CSP
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 680, deviceScaleFactor: 2, mobile: true });
  await send("Page.navigate", { url }); await sleep(2500);
  await evalJs(`(async()=>{document.getElementById('visitor-name-input').value='Bench';document.querySelector('#setup-screen .btn-primary')?.click();await new Promise(r=>setTimeout(r,1500));})()`);
  // Fail loudly if the world is not really rendering (setup/loading overlay still up would make every number meaningless).
  const live = await evalJs(`(async()=>{const c=await import('/src/ui/customizer.js');const g=document.getElementById('game');const a=g.toDataURL();await new Promise(r=>setTimeout(r,600));return JSON.stringify({setupOpen:c.setupOpen,loadingActive:c.loadingActive,setupDisplay:getComputedStyle(document.getElementById('setup-screen')).display,animating:a!==g.toDataURL()})})()`);
  console.log("world-live", live);
  const lv = JSON.parse(live);
  if (lv.setupOpen || lv.loadingActive || lv.setupDisplay !== "none" || !lv.animating) throw new Error("World not rendering (setup still open or canvas static): benchmark invalid");
  const css = { bg: "#bg-canvas{display:none!important}", hud: ".hud,#hud{display:none!important}", filters: "*{filter:none!important;backdrop-filter:none!important}" };
  const sel = { bg: "#bg-canvas", hud: ".hud,#hud" };
  for (const h of hide) if (css[h]) {
    await evalJs(`document.head.insertAdjacentHTML('beforeend','<style>${css[h]}</style>')`);
    if (sel[h]) { const hidden = await evalJs(`(()=>{const e=document.querySelector('${sel[h]}');return e?getComputedStyle(e).display==='none':'selector-not-found'})()`); console.log(`hide=${h} effective:`, hidden); if (hidden !== true) throw new Error(`--hide=${h} did not take effect`); }
  }
  const info = await evalJs(`JSON.stringify({vp:innerWidth+'x'+innerHeight,dpr:devicePixelRatio,canvas:document.getElementById('game').width+'x'+document.getElementById('game').height,scene:document.getElementById('game')&&'ok'})`);
  console.log("env", info, "hide=", hide.join(",") || "none");
  for (const rate of rates) {
    await send("Emulation.setCPUThrottlingRate", { rate });
    for (const [name, hour] of [["day", 13], ["night", 23]]) {
      const r = await evalJs(`(async()=>{const m=await import('/tests/bench/frame-cost.js?v='+Date.now());return JSON.stringify(await m.runCadenceBench(${ms},${hour}))})()`);
      console.log(`cpu ${rate}x ${name}`, r);
    }
    // Calibration: a fixed busy loop must slow down ~rate x vs 1x, proving the throttle really applied.
    const cal = await evalJs(`(()=>{const t=performance.now();let x=0;for(let i=0;i<3e7;i++)x+=Math.sqrt(i);return +(performance.now()-t).toFixed(0)})()`);
    console.log(`cpu ${rate}x fixed busy-loop ms (calibration, must scale ~${rate}x vs 1x)`, cal);
  }
  ws.close();
} finally { chrome.kill(); try { rmSync(profile, { recursive: true, force: true }); } catch {} }
