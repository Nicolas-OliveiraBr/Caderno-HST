import {readFileSync} from 'node:fs';
import {fold,match,catalogLink,nrListAnswer} from './src/catalog.js';

const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
const norms = read('./public/normas.json');
const stop = new Set('a ao aos as com como da das de do dos e em entre essa esse esta este eu isso isto na nas no nos o os ou para pela pelas pelo pelos por que se sem sua suas seu seus um uma uns umas voce voces qual quais sobre tem ter ser sao foi nr numero numeros norma normas regulamentadora regulamentadoras explique exemplo pode quero trabalho trabalhos atividade atividades'.split(' '));
function terms(text){
  return fold(text).split(/[^a-z0-9.]+/).filter(t=>t.length>2&&!stop.has(t));
}

// Prepare searchable pages once when the server starts.
const pages = read('./corpus.json').flatMap(doc=>doc.pages.flatMap((text,i)=>
  text.length>50?[{doc,page:i+1,text,normalized:fold(text),words:new Set(terms(text))}]:[]));
const frequency=new Map();
for(const page of pages) for(const word of page.words) frequency.set(word,(frequency.get(word)||0)+1);

function pageScore(page, query, queryTerms){
  let score=0;
  for(const word of queryTerms){
    if(page.words.has(word)) score += 1 + Math.log(1 + pages.length/(frequency.get(word)||1));
  }
  // Reward an exact subject phrase. This helps short natural-language prompts
  // such as “trabalho em altura” outrank pages that merely mention one word.
  const phrase=fold(query).replace(/[^a-z0-9]+/g,' ').trim();
  if(phrase.length>=7 && page.normalized.includes(phrase)) score+=5;
  // A direct match in a page heading is usually a strong relevance signal.
  const heading=page.text.slice(0,260);
  for(const word of queryTerms) if(terms(heading).includes(word)) score+=0.7;
  return score;
}

export function evidence(messages){
  const question=messages.at(-1).content;
  let rows=match(question,norms);
  let contextQuestion=question;
  if(!rows.length){
    for(const m of messages.slice(0,-1).reverse()){
      rows=match(m.content,norms);
      if(rows.length){contextQuestion=m.content+' '+question;break;}
    }
  }
  const numbers=new Set(rows.map(row=>row.n));
  const query=new Set(terms(contextQuestion));
  const ranked=pages
    .filter(p=>!numbers.size||numbers.has(p.doc.n))
    .map(p=>({p,score:pageScore(p,contextQuestion,query)}))
    .filter(r=>r.score>0||numbers.size)
    .sort((a,b)=>b.score-a.score||a.p.page-b.p.page);

  const refs=rows.map(row=>({title:'MTE · NR-'+row.n,url:row.url,text:'Catálogo do MTE: NR-'+row.n+' — '+row.title}));
  // Return a wider candidate set. The server will select the best passages
  // for the configured model rather than taking only the first pages.
  const rankedPages=ranked.map(({p})=>p);
  const firstPages=rows.map(row=>pages.find(p=>p.doc.n===row.n&&p.page===1)).filter(Boolean);
  const selectedPages=[...new Set([...firstPages,...rankedPages])].slice(0,8);
  for(const p of selectedPages) refs.push({title:'NR-'+p.doc.n+' · PDF, p. '+p.page,url:p.doc.url+'#page='+p.page,text:p.text});
  if(!refs.length)refs.push({...catalogLink,text:norms.map(r=>'NR-'+r.n+' '+r.title).join('\n')});
  return refs;
}

// Select a contiguous, readable excerpt instead of slicing the beginning of
// every PDF page. This prevents the relevant clause from being cut off.
export function relevantExcerpt(text, query, maxLength=1900){
  const clean=String(text||'').replace(/\s+/g,' ').trim();
  if(clean.length<=maxLength)return clean;
  const queryTerms=[...new Set(terms(query))];
  if(!queryTerms.length)return clean.slice(0,maxLength);
  const step=240;
  let bestStart=0,bestScore=-1;
  for(let start=0;start<clean.length;start+=step){
    const part=clean.slice(start,start+maxLength);
    const normalized=fold(part);
    let score=0;
    for(const word of queryTerms){
      const escaped=word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      const hits=(normalized.match(new RegExp('\\b'+escaped+'\\b','g'))||[]).length;
      score+=hits*(1+Math.log(1+(frequency.get(word)||1)));
    }
    if(score>bestScore){bestScore=score;bestStart=start;}
  }
  // Include a little lead-in so a paragraph does not begin mid-sentence.
  const start=Math.max(0,bestStart-100);
  return clean.slice(start,start+maxLength);
}

// Share the project's exact catalog with the server's deterministic list path.
export function catalogListAnswer(question){return nrListAnswer(question,norms);}
