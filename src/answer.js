import {redirect} from '../scope.js';

export function formatAnswer(text, refs, responseKind=null, partial=false){
  if(responseKind==='FORA'||/^\s*\[FORA\]/i.test(text||''))return {...redirect};
  const raw=String(text||'');
  if(!raw.trim())return {text:'Não consegui obter uma resposta completa desta vez. Tente novamente com uma pergunta mais específica.',sources:[],partial:true,reference:null};

  const conversational=responseKind==='CONVERSA'||/^\s*\[CONVERSA\]/i.test(raw);
  const cleaned=raw.replace(/^\s*\[(?:CONVERSA|ESTUDO)\]\s*/i,'').trim();
  const ids=[...new Set([...raw.matchAll(/\[(\d+)\]/g)].map(m=>Number(m[1])))];
  const validIds=ids.filter(n=>Number.isInteger(n)&&n>0&&n<=refs.length);
  let sources=validIds.map(n=>({title:'['+n+'] '+refs[n-1].title,url:refs[n-1].url}));

  // A model can produce a useful, source-based answer and still omit or
  // misnumber an inline citation. Preserve its answer and expose the relevant
  // retrieved PDF passages instead of replacing every such reply with one
  // generic error message.
  if(!sources.length&&!conversational){
    sources=refs.filter(r=>!r.title.startsWith('MTE')).slice(0,4)
      .map(r=>({title:r.title,url:r.url}));
    if(!sources.length&&refs[0])sources=[{title:refs[0].title,url:refs[0].url}];
  }
  return {
    text:cleaned||'Não consegui obter uma resposta completa desta vez. Tente novamente com uma pergunta mais específica.',
    sources,
    partial:partial||!cleaned,
    reference:null
  };
}
