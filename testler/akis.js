const {chromium}=require('playwright'),http=require('http'),fs=require('fs');
const root=require('path').join(__dirname,'..')+'/';
const srv=http.createServer((q,r)=>{const p=q.url==='/'?'index.html':q.url.slice(1);if(p==='sayac.mp4'){r.writeHead(200,{'content-type':'video/mp4'});return r.end(fs.readFileSync(root+p))}
 if(!fs.existsSync(root+p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(fs.readFileSync(root+p))}).listen(8123);
let fail=0;const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)fail++};
(async()=>{
 const b=await chromium.launch();const T0=new Date('2026-12-22T14:00:00');
 const mk=async(o)=>{const c=await b.newContext({locale:'tr-TR',timezoneId:'Europe/Istanbul',...o});const p=await c.newPage();p.on('pageerror',e=>{ok(false,'pageerror '+e.message)});return p};
 const p=await mk({viewport:{width:1024,height:768},hasTouch:true});
 await p.clock.install({time:T0});await p.goto('http://localhost:8123/');
 
 const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sure-sayaci-v1')));
 const go=async(m)=>{await p.clock.fastForward(m*60000)};
 await p.click('#go');await go(25);await p.fill('#note','Matematik');await p.press('#note','Enter');
 await p.click('#go');await go(7);await p.click('#go');await go(18);await p.click('#go');await go(5);await p.click('#go');await go(32);await p.click('#go');
 let s=await st(),t=s.docs[s.cur];ok(t.segs.length===3,'3 parts');ok(t.segs[0].n==='Matematik','note on part 1');
 ok(Math.abs(t.segs[0].e-t.segs[0].s-25*6e4)<3000,'part 1 is 25 min');
 for(const w of ['Paragraf','Mola']){await p.fill('#neww',w);await p.press('#neww','Enter')}
 // armed word (Mola) -> tap first break in the chart
 await p.locator('#chart [data-k^="b:"]').first().click();s=await st();ok(s.docs[s.cur].segs[0].b==='Mola','tap word then break');
 // drag Paragraf onto part 2
 await p.locator('#words').scrollIntoViewIfNeeded();
 const w=await p.locator('#words [data-w="paragraf"]').boundingBox(),k2=s.docs[s.cur].segs[1].id;
 const c=await p.locator(`#chart [data-k="${k2}"]`).boundingBox();
 await p.mouse.move(w.x+20,w.y+15);await p.mouse.down();await p.mouse.move(w.x+60,w.y+40,{steps:4});await p.mouse.move(c.x+c.width/2,c.y+c.height/2,{steps:6});await p.mouse.up();
 s=await st();ok(s.docs[s.cur].segs[1].n==='Paragraf','drag word onto part 2: '+s.docs[s.cur].segs[1].n);
 // edit end time, invalid then valid
 const k3=s.docs[s.cur].segs[2].id;await p.click(`#parts [data-k="${k3}"]>button`);
 await p.fill('#edn','Türkçe');await p.press('#edn','Enter');await p.waitForTimeout(50);await p.clock.runFor(50);
 s=await st();ok(s.docs[s.cur].segs[2].n==='Türkçe','note in editor');
 await p.fill('#eds','14:10:00');await p.locator('#eds').blur();s=await st();ok(new Date(s.docs[s.cur].segs[2].s).getHours()===14&&s.docs[s.cur].segs[2].s>s.docs[s.cur].segs[1].e,'overlap refused');
 
 await p.click('#vring');
 // break -> work, undo
 const bk='b:'+s.docs[s.cur].segs[1].id;await p.click(`#parts [data-k="${bk}"]>button`);await p.click('[data-a=work]');s=await st();ok(s.docs[s.cur].segs.length===4,'break to work');
 await p.click('#toast button');s=await st();ok(s.docs[s.cur].segs.length===3,'undo');
 // bubble: open, drag, run
 await p.evaluate(()=>scrollTo(0,0));await p.click('#orb');ok(await p.isVisible('#pan'),'bubble opens');await p.click('#go2');ok((await p.textContent('#go2'))==='Durdur','start from bubble');
 await go(3);await p.locator('#pw [data-w]').first().click();s=await st();ok(s.docs[s.cur].segs[3].n!=='','chip in bubble');
 await p.click('#shut');const o=await p.locator('#orb').boundingBox();await p.mouse.move(o.x+30,o.y+30);await p.mouse.down();await p.mouse.move(200,500,{steps:5});await p.mouse.up();
 const o2=await p.locator('#orb').boundingBox();ok(Math.abs(o2.x+30-200)<4&&Math.abs(o2.y+30-500)<4,'bubble dragged');await p.clock.runFor(100);ok(!await p.isVisible('#pan'),'drag does not open');
 // reload while running
 await go(2);await p.reload();ok((await p.textContent('#go'))==='Durdur','survives reload while running');await p.click('#go');
 // PiP logic with a simulated floating state
 const r=await p.evaluate(async()=>{const v=document.getElementById('vid');let ct=0,pa=true,mode='inline';
  Object.defineProperties(v,{currentTime:{get:()=>ct,set:x=>{ct=x},configurable:true},paused:{get:()=>pa,configurable:true},readyState:{get:()=>4,configurable:true},webkitPresentationMode:{get:()=>mode,configurable:true}});
  v.play=async()=>{if(pa){pa=false;v.dispatchEvent(new Event('play'))}};v.pause=()=>{if(!pa){pa=true;v.dispatchEvent(new Event('pause'))}};v.webkitSetPresentationMode=m=>{mode=m;v.dispatchEvent(new Event('webkitpresentationmodechanged'))};
  const S=()=>{const s=JSON.parse(localStorage.getItem('sure-sayaci-v1'));return s.docs[s.cur].segs};const out=[];
  document.getElementById('pip').click();await Promise.resolve();await new Promise(r=>queueMicrotask(r));out.push(S().length,!S().at(-1).e,mode,Math.round(ct));v.dataset.x=1;window.__v=v;window.__S=S;window.__adv=x=>ct+=x;return out});
 console.log('pip open',r);ok(r[1]&&r[2]==='picture-in-picture','PiP opens and starts');
 await go(10);let q=await p.evaluate(()=>{__adv(600);__v.pause();const a=__S();return[a.length,(a.at(-1).e-a.at(-1).s)/6e4]});ok(Math.abs(q[1]-10)<.1,'pause in window stops: '+q);
 await go(4);q=await p.evaluate(()=>{__v.play();return[__S().length,!__S().at(-1).e]});ok(q[1],'play in window starts a new part '+q);
 await go(20);q=await p.evaluate(()=>{__adv(300);__v.pause();const a=__S();return(a.at(-1).e-a.at(-1).s)/6e4});ok(Math.abs(q-5)<.1,'late pause uses the video clock: '+q);
 // next day opens a new tab
 await p.clock.fastForward(20*36e5);await p.click('#go');s=await st();ok(Object.values(s.docs).filter(d=>d.segs).length===2,'next day opens a new tab');
 await p.selectOption('#range','7');
 const seed=JSON.stringify(await st());
 for(const [n,o] of [['phone',{viewport:{width:360,height:740}}],['dark',{viewport:{width:820,height:1180},colorScheme:'dark'}]]){const x=await mk(o);await x.clock.install({time:new Date('2026-12-23T12:40:00')});await x.addInitScript(d=>localStorage.getItem('sure-sayaci-v1')||localStorage.setItem('sure-sayaci-v1',d),seed.replace(/"cur":"[^"]+"/,`"cur":"${t.id}"`));await x.goto('http://localhost:8123/');ok(await x.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' no sideways scroll')}
 console.log('h264 here:',await p.evaluate(()=>document.createElement('video').canPlayType('video/mp4; codecs="avc1.4D401F"')));
 await b.close();srv.close();console.log(fail?fail+' FAILED':'ALL OK');process.exitCode=fail?1:0})().catch(e=>{console.error(e);process.exit(1)});
