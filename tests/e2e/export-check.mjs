// Export check (save PNG / share) with real makers + real pngActions, driven over CDP. No dependencies.
//   python3 -m http.server 8765 &   node tests/e2e/export-check.mjs http://localhost:8765/
// Covers 5 export sites x (download, download with Instagram UA, share ok / absent / denied / abort).
// Asserts nothing itself: read the table. Expect real PNG files with the expected size, preview=true for the
// Instagram UA and the share-none/denied cases, navigated=false everywhere. Real WebView behaviour (long-press save,
// the OS share sheet) cannot be emulated here and needs a real device.
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const url = process.argv[2] ?? "http://localhost:8765/";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 9700 + Math.floor(Math.random() * 200);
const profile = mkdtempSync(join(tmpdir(), "exp-")); const dl = join(profile, "dl"); mkdirSync(dl);
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
const sleep = (t) => new Promise((r) => setTimeout(r, t));
const conn = async (wsUrl) => { const ws = new WebSocket(wsUrl); await new Promise((r) => (ws.onopen = r)); let id = 0; const p = new Map(); const ev = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) p.get(m.id)?.(m); else ev.push(m); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; p.set(i, (m) => (m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });
  return { send, ev, ws }; };
try {
  let ver; for (let i = 0; i < 40 && !ver; i++) { await sleep(250); try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch {} }
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const br = await conn(ver.webSocketDebuggerUrl); const pg = await conn(target.webSocketDebuggerUrl);
  await br.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dl, eventsEnabled: true });
  await pg.send("Page.enable"); await pg.send("Runtime.enable"); await pg.send("Log.enable");
  if (process.argv.includes("--bypass")) await pg.send("Page.setBypassCSP", { enabled: true });
  await pg.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 680, deviceScaleFactor: 2, mobile: true });
  const ev = async (expression, gesture = false) => { const r = await Promise.race([sleep(20000).then(()=>{throw new Error("eval timeout: "+expression.slice(0,80))}), pg.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: gesture })]); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? "eval"); return r.result.value; };
  await pg.send("Page.navigate", { url }); await sleep(2500);
  await ev(`(async()=>{document.getElementById('visitor-name-input').value='Test';document.querySelector('#setup-screen .btn-primary')?.click();await new Promise(r=>setTimeout(r,1500))})()`);
  // sites: real makers
  await ev(`(async()=>{
    const {makeReceipt}=await import('/src/ui/receipt.js'); const {makeTarotPrint}=await import('/src/render/tarot.js');
    const gc=await import('/src/render/garden-cards.js'); const c=await import('/src/data/content.js'); const png=await import('/src/ui/png.js');
    const scene=document.createElement('canvas');scene.width=240;scene.height=184;scene.getContext('2d').fillStyle='#4a8';scene.getContext('2d').fillRect(0,0,240,184);
    window.__png=png;
    window.__sites={
      receipt:()=>makeReceipt('Test',c.BAR_DRINKS[0],'wish'),
      tarot:()=>makeTarotPrint('Test',c.BAR_TAROT_CARDS[0],c.BAR_TAROT_CARDS[0].messages?.[0]??'msg'),
      photo:()=>gc.photo(scene,66,31,'Test'),
      drawing:()=>gc.drawing(Array.from({length:64},(_,i)=>i%5)),
      seed:()=>gc.seedCard({type:0,name:'Test',date:'2026-12-21',wish:'wish'})
    };
    return 1})()`);
  const ihdr = (f) => { const b = readFileSync(f); return b.subarray(1, 4).toString() === "PNG" ? `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` : "NOT-PNG"; };
  const scenarios = {
    "download": { stub: "", act: "download" },
    "download@IG": { ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 300.0.0.0", act: "download" },
    "share-ok": { stub: "navigator.canShare=()=>true;navigator.share=async d=>{window.__shared={n:d.files[0].name,t:d.files[0].type,s:d.files[0].size}};", act: "share" },
    "share-none": { stub: "navigator.share=undefined;navigator.canShare=undefined;", act: "share" },
    "share-denied": { stub: "navigator.canShare=()=>true;navigator.share=async()=>{throw new DOMException('x','NotAllowedError')};", act: "share" },
    // Emulates navigator.share() having consumed the user activation: no auto-preview, a "Xem ảnh" link instead.
    "share-denied-noact": { stub: "navigator.canShare=()=>true;navigator.share=async()=>{throw new DOMException('x','NotAllowedError')};", act: "share", gesture: false, thenClick: true },
    "share-abort": { stub: "navigator.canShare=()=>true;navigator.share=async()=>{throw new DOMException('x','AbortError')};", act: "share" }
  };
  const rows = [];
  const only = (process.argv.find((a) => a.startsWith("--only=")) ?? "").split("=")[1]?.split(",");
  for (const [sname, sc] of Object.entries(scenarios)) {
    if (only && !only.includes(sname)) continue;
    await pg.send("Emulation.setUserAgentOverride", { userAgent: sc.ua ?? (await ev("navigator.userAgent.replace('Headless','')")) });
    for (const site of ["receipt", "tarot", "photo", "drawing", "seed"]) {
      console.error("run", sname, site);
      for (const f of readdirSync(dl)) rmSync(join(dl, f));
      br.ev.length = 0;
      if (sc.gesture === false) await sleep(5600); // let any earlier transient user activation (about 5s) expire
      const before = await ev("location.href");
      await ev(`(async()=>{window.__shared=null;${sc.stub ?? ""}
        document.querySelectorAll('dialog.png-preview').forEach(d=>d.remove());
        const c=__sites['${site}'](); const st=document.createElement('p'); document.body.append(st); window.__st=st;
        window.__act=__png.pngActions(c,st,'${site}.png'); window.__dim=c.width+'x'+c.height; await new Promise(r=>setTimeout(r,400)); return 1})()`);
      await ev(`(async()=>{try{await __act.${sc.act}()}catch(e){window.__err=String(e)} await new Promise(r=>setTimeout(r,500));return 1})()`, sc.gesture !== false);
      const previewBeforeClick = sc.thenClick ? await ev("!!document.querySelector('dialog.png-preview[open]')") : null;
      if (sc.thenClick) { await ev("document.querySelector('.png-status-link')?.click();new Promise(r=>setTimeout(r,400))", true); }
      await sleep(sc.act === "download" ? 800 : 100);
      const begun = br.ev.filter((m) => m.method === "Browser.downloadWillBegin").map((m) => `${m.params.suggestedFilename}<${String(m.params.url).slice(0, 30)}`);
      const files = readdirSync(dl).filter((f) => !f.endsWith(".crdownload"));
      const st = await ev(`JSON.stringify({dim:__dim,shared:__shared,status:__st.textContent,preview:!!document.querySelector('dialog.png-preview[open]'),err:window.__err||null,href:location.href})`);
      const o = JSON.parse(st);
      console.log('ROW', JSON.stringify({ scenario: sname, site, file: files[0] ? 'saved' : '-', preview: o.preview, st: o.status.slice(0,30) }));
      rows.push({ scenario: sname, site, file: files[0] ? `${files[0]} ${ihdr(join(dl, files[0]))} ${readFileSync(join(dl, files[0])).length}B` : "-", expect: o.dim, shared: o.shared ? `${o.shared.t} ${o.shared.n} ${o.shared.s}B` : "-", preview: o.preview, previewBeforeClick, begun: begun.join(";") || "-", status: o.status.slice(0, 50), navigated: o.href !== before });
    }
  }
  console.table(rows);
  const errs = [...pg.ev, ...br.ev].filter((m) => m.method === "Runtime.exceptionThrown" || (m.method === "Log.entryAdded" && m.params.entry.level === "error"));
  console.log("errors:", errs.length, errs.slice(0, 5).map((e) => JSON.stringify(e.params).slice(0, 200)));
} catch (e) { console.log('SCRIPT ERROR', e.stack); } finally { chrome.kill(); await sleep(500); try { rmSync(profile, { recursive: true, force: true }); } catch {} }
