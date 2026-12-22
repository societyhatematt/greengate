import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
const types={'.html':'text/html','.json':'application/json','.md':'text/plain','.log':'text/plain'};
createServer((req,res)=>{
  const map={'/':'public/index.html','/state.json':'runs/state.json','/report':'runs/morning-report.md','/log':'runs/night-shift.log'};
  const file=map[(req.url||'/').split('?')[0]]||'public/index.html';
  if(!existsSync(file)){res.writeHead(404);return res.end('not yet');}
  res.writeHead(200,{'content-type':types[file.slice(file.lastIndexOf('.'))]||'text/plain'});
  res.end(readFileSync(file));
}).listen(process.env.PORT||4173,'0.0.0.0',()=>console.log('GreenGate dashboard http://localhost:'+(process.env.PORT||4173)));
