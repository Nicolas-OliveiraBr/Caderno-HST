import {readFileSync} from 'node:fs';
import {fold,match,catalogLink} from './src/catalog.js';
const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
const norms = read('./public/normas.json');
const stop = new Set('como qual quais para dos das que uma sobre isso pelo pela com nos nas tem sao por norma explique exemplo pode quero voce essa esta meu minha'.split(' '));
function terms(text){
  return fold(text).split(/[^a-z0-9.]+/).filter(t=>t.length>2&&!stop.has(t));
}
const pages = read('./corpus.json').flatMap(doc=>doc.pages.flatMap((text,i)=>
  text.length>50?[{doc,page:i+1,text,words:new Set(terms(text))}]:[]));
const frequency=new Map();
for(const page of pages) for(const word of page.words) frequency.set(word,(frequency.get(word)||0)+1);
export function evidence(messages){
  const question=messages.at(-1).content;
  let rows=match(question,norms);
  if(!rows.length){
    for(const m of messages.slice(0,-1).reverse()){
      rows=match(m.content,norms);
      if(rows.length)break;
    }
  }
  const numbers=new Set(rows.map(row=>row.n));
  const query=new Set(terms(question));
  const ranked=pages.filter(p=>!numbers.size||numbers.has(p.doc.n)).map(p=>{
    let score=0;
    for(const t of query)if(p.words.has(t))score+=Math.log(1+pages.length/frequency.get(t));
    return {p,score};
  }).filter(r=>r.score||numbers.size).sort((a,b)=>b.score-a.score||a.p.page-b.p.page);
  const refs=rows.map(row=>({title:'MTE · NR-'+row.n,url:row.url,text:'Catálogo do MTE: NR-'+row.n+' — '+row.title}));
  for(const {p} of ranked.slice(0,6)) refs.push({title:'NR-'+p.doc.n+' · PDF, p. '+p.page,url:p.doc.url+'#page='+p.page,text:p.text.slice(0,8500)});
  if(!refs.length)refs.push({...catalogLink,text:norms.map(r=>'NR-'+r.n+' '+r.title).join('\n')});
  return refs;
}
