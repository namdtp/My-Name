// Giả lập trình duyệt trong Instagram (chuỗi nhận dạng, cảm ứng, 5 cỡ màn hình) và đi hết hành trình 5/5.
//   python3 -m http.server 8765 &   NODE_PATH=$(npm root -g) node tests/e2e/instagram-check.cjs http://localhost:8765/ winter|green
// Không thay được điện thoại thật: nhấn giữ để lưu ảnh và bảng chia sẻ của hệ điều hành vẫn phải thử tay.
const {chromium,devices}=require('playwright');
const UA={ios:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 Instagram 360.0.0.30.109 (iPhone15,2; iOS 18_1; vi_VN; vi; scale=3.00; 1179x2556; 1)',android:'Mozilla/5.0 (Linux; Android 14; SM-S911B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 Instagram 360.0.0.30.109 Android'};
const base=process.argv[2]||'http://localhost:8765/';
(async()=>{const b=await chromium.launch();const vps=[['ios',390,680],['ios',375,667],['android',360,740],['android',360,600],['ios',390,844]];
const run=async(season,[os,width,height])=>{const c=await b.newContext({viewport:{width,height},userAgent:UA[os],hasTouch:true,isMobile:true,deviceScaleFactor:2});const pg=await c.newPage();const er=[],bad=[];pg.on('pageerror',e=>er.push(e.message));pg.on('console',m=>m.type()==='error'&&!/ERR_|fonts/.test(m.text())&&!/\/api\//.test(m.location().url)&&er.push(m.text()));
 const ok=(n,v)=>{if(!v)bad.push(n)};const wait=t=>pg.waitForTimeout(t);
 await pg.goto(base+'?season='+season);await pg.waitForSelector('#loading-screen.hidden',{state:'attached',timeout:9000});await wait(300);
 await pg.evaluate(()=>{document.getElementById('visitor-name-input').value='Bé Na'});await pg.locator('#setup-screen .btn-primary').last().tap();await wait(900);
 ok('setup closed',await pg.evaluate(()=>{const s=document.getElementById('setup-screen');return s.classList.contains('hidden')||!s.checkVisibility()||s.getAttribute('aria-hidden')==='true'}));
 const over=()=>pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok('no overflow',await over()<=0);
 // HUD, joystick, A in view and not covered
 const hit=await pg.evaluate(()=>['.joystick','#btn-action','#btn-ambient','#btn-sound'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [q,r.width|0,r.bottom<=innerHeight&&r.right<=innerWidth&&!!e?.closest(q)]}));for(const h of hit)ok(h.join(' '),h[2]);
 const pos=()=>pg.evaluate(async()=>{const p=(await import('/src/game/entities.js')).player;return [p.x,p.y]});
 const cdp=await c.newCDPSession(pg);const j=await pg.locator('.joystick').boundingBox(),a=await pg.locator('#btn-action').boundingBox();const jx=j.x+j.width/2,jy=j.y+j.height/2;
 const p0=await pos();const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id])=>({x,y,id}))});
 await T('touchStart',[[jx,jy,1]]);await T('touchMove',[[jx-40,jy,1]]);await wait(400);await T('touchStart',[[jx-40,jy,1],[a.x+a.width/2,a.y+a.height/2,2]]);await wait(150);await T('touchEnd',[[jx-40,jy,1]]);await wait(150);await T('touchEnd',[]);const p1=await pos();ok('joystick+A moves '+[p0,p1],Math.hypot(p1[0]-p0[0],p1[1]-p0[1])>8);await wait(300);const p2=await pos();await wait(250);const p3=await pos();ok('stops on release',Math.hypot(p3[0]-p2[0],p3[1]-p2[1])<1);
 const close=async()=>{for(let i=0;i<4;i++){await pg.keyboard.press('Escape');await wait(120)}await pg.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close())});await wait(150)};await close();
 for(const k of '23451'){await pg.keyboard.press(k);if(k==='1'){await pg.evaluate(async()=>{window.__s=await import('/src/game/scene-state.js')});await pg.waitForFunction(()=>__s.currentScene==='room_home'&&!__s.sceneFade.active);await wait(200);await pg.keyboard.press('1')}await pg.waitForFunction(()=>!!document.querySelector('dialog[open], .overlay.open'),null,{timeout:9000}).catch(()=>{});ok('corner '+k,await pg.evaluate(()=>!!document.querySelector('dialog[open], .overlay.open')));ok('overflow '+k,await over()<=0);await close()}
 ok('5/5 '+(await pg.textContent('.pill-progress')).trim(),/5\/5/.test(await pg.textContent('.pill-progress')));
 // PNG in-app path
 await pg.evaluate(async()=>{const p=await import('/src/ui/png.js');const g=await import('/src/render/garden-cards.js');const d=document.createElement('div');d.id='__t';d.style='position:fixed;inset:0;z-index:99999;background:#fff';document.body.append(d);const st=document.createElement('p');const r=p.pngActions(g.seedCard({type:0,name:'Na',date:'2026-12-22',wish:'vui'}),st,'na.png');d.append(st);const q=document.createElement('button');q.textContent='x';q.onclick=r.download;d.append(q)}).catch(e=>bad.push('png '+e.message.slice(0,120)));
 const btn=pg.locator('#__t button').first();if(await btn.count()){await btn.tap();ok('png preview',await pg.waitForFunction(()=>[...document.querySelectorAll('img')].some(i=>/^(blob|data):/.test(i.src)&&i.naturalWidth>100&&i.checkVisibility()),null,{timeout:5000}).then(()=>true,()=>false))}else bad.push('png button');
 console.log(season,os,width+'x'+height,bad.length?'FAIL '+bad.join(' ; '):'ok','errors',er.join('|')||0);await c.close()};
 for(const s of [process.argv[3]||'winter'])await Promise.all(vps.map(v=>run(s,v).catch(e=>console.log(s,v.join(' '),'CRASH',e.message.slice(0,300)))));
 await b.close()})()
