import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
const types={'.html':'text/html','.json':'application/json','.md':'text/plain','.log':'text/plain'};
// Railway aliases (/state.json, /report, /log) and the tracked runs/
// paths GitHub Pages uses both resolve to the same final run files.
const map={
  '/':'public/index.html',
  '/index.html':'public/index.html',
  '/state.json':'runs/state.json',
  '/runs/state.json':'runs/state.json',
  '/report':'runs/morning-report.md',
  '/runs/morning-report.md':'runs/morning-report.md',
  '/log':'runs/night-shift.log',
  '/runs/night-shift.log':'runs/night-shift.log'
};
createServer((req,res)=>{
  const file=map[(req.url||'/').split('?')[0]]||'public/index.html';
  if(!existsSync(file)){res.writeHead(404);return res.end('not yet');}
  res.writeHead(200,{
    'content-type':types[file.slice(file.lastIndexOf('.'))]||'text/plain',
    'cache-control':'no-store'
  });
  res.end(readFileSync(file));
}).listen(process.env.PORT||4173,'0.0.0.0',()=>console.log('GreenGate dashboard http://localhost:'+(process.env.PORT||4173)));
