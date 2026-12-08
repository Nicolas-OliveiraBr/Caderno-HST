import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {statusHandler,chatHandler,getProviderInfo} from './lib/chat-api.js';

const assets=new Set(['index.html','app.js','style.css','sw.js','manifest.webmanifest','normas.json','icon192.png','icon512.png']);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webmanifest':'application/manifest+json','.json':'application/json','.png':'image/png'};
const json=(res,status,payload)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(payload));};

http.createServer(async(req,res)=>{
  try{
    const path=(req.url||'/').split('?')[0];
    if(path==='/api/status')return statusHandler(req,res);
    if(path==='/api/chat')return chatHandler(req,res);
    const file=path==='/'?'index.html':path.slice(1);
    if(req.method!=='GET'||!assets.has(file))return json(res,404,{error:'Não encontrado.'});
    const bytes=await readFile(new URL('./public/'+file,import.meta.url));
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});
    res.end(bytes);
  }catch(e){json(res,e.status||502,{error:e.status?e.message:'Falha ao processar a solicitação.'});}
}).listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1',()=>{
  const info=getProviderInfo();
  console.log('Caderno HST · porta '+(process.env.PORT||3000)+' · '+(info.ai?info.provider:'guia local'));
});
