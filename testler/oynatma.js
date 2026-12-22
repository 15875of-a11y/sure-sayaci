const {chromium}=require('playwright'),http=require('http'),fs=require('fs');const root=require('path').join(__dirname,'..')+'/';
const srv=http.createServer((q,r)=>{const p=q.url==='/'?'index.html':q.url.slice(1);if(!fs.existsSync(root+p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('mp4')?'video/mp4':'text/html; charset=utf-8'});r.end(fs.readFileSync(root+p))}).listen(8124);
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8124/');await p.waitForFunction(()=>!document.getElementById('pip').disabled);
await p.waitForFunction(()=>vid.readyState>0);console.log('duration',await p.evaluate(()=>vid.duration));
await p.click('#pip');await p.waitForTimeout(4500);
console.log(await p.evaluate(()=>({pip:document.pictureInPictureElement===vid,ct:vid.currentTime,paused:vid.paused,big:big.textContent,btn:pip.textContent,msg:pipmsg.textContent,go:go.textContent})));
await p.evaluate(()=>vid.pause());await p.waitForTimeout(300);console.log('after pause',await p.textContent('#go'),await p.textContent('#big'));
await b.close();srv.close()})()
