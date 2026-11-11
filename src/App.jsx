import React,{useState,useRef,useEffect} from 'react';
import Markdown from './Markdown.jsx';
import {requestAnswer} from './chat.js';
import {createRoot} from 'react-dom/client';
import {fold,localAnswer,catalogLink} from './catalog.js';

const prefix='hst.thread.v2.';
const uid=()=>globalThis.crypto?.randomUUID?.() || Date.now()+'-'+Math.random().toString(36).slice(2);
function readThreads(){
  try{return Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>JSON.parse(localStorage.getItem(k))).filter(t=>t?.id&&Array.isArray(t.messages)).sort((a,b)=>b.updated-a.updated);}
  catch{return [];}
}
function readSetting(k){try{return localStorage.getItem(k);}catch{return null;}}
const icons={book:'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1z M12 6v14',plus:'M12 5v14 M5 12h14',menu:'M3 6h18 M3 12h18 M3 18h18',arrow:'M12 19V5 M5 12l7-7 7 7',moon:'M20 15A9 9 0 019 4a9 9 0 1011 11z',sun:'M12 1v2 M12 21v2 M1 12h2 M21 12h2 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2 M16 12a4 4 0 11-8 0 4 4 0 018 0',chat:'M4 4h16v12H9l-5 4z'};
function Icon({name}){return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>;}
function App(){
  const [threads,setThreads]=useState(readThreads);
  const [id,setId]=useState(()=>readSetting('hst.active')||uid());
  const [theme,setTheme]=useState(()=>readSetting('hst-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'escuro':'claro'));
  const [tab,setTab]=useState('chat'),[draft,setDraft]=useState(''),[filter,setFilter]=useState('');
  const [norms,setNorms]=useState([]),[provider,setProvider]=useState(''),[online,setOnline]=useState(navigator.onLine);
  const [pending,setPending]=useState(''),[failure,setFailure]=useState(''),[storageError,warn]=useState('');
  const errors=useRef({});
  const activeRequest=useRef(null);
  const [preview,setPreview]=useState('');
  const nearEnd=useRef(true);
  const drawer=useRef(null),input=useRef(null),log=useRef(null),lock=useRef(false);
  const thread=threads.find(t=>t.id===id),messages=thread?.messages||[];
  const local=!online||provider==='local';
  function persist(key,value){try{localStorage.setItem(key,value);}catch{warn('Armazenamento indisponível ou cheio. As alterações desta sessão podem se perder ao fechar.');}}
  useEffect(()=>{document.documentElement.dataset.theme=theme;persist('hst-theme',theme);},[theme]);
  useEffect(()=>{persist('hst.active',id);},[id]);
  useEffect(()=>{
    const viewport=window.visualViewport;
    const fit=()=>document.documentElement.style.setProperty('--visible-height', (viewport?.height||window.innerHeight)+'px');
    fit();viewport?.addEventListener('resize',fit);
    function status(){setOnline(navigator.onLine);fetch('/api/status').then(r=>r.json()).then(v=>setProvider(v.provider||'local')).catch(()=>setProvider('local'));}
    function sync(e){if(e.key===null||e.key.startsWith(prefix))setThreads(readThreads());}
    status();fetch('/normas.json').then(r=>r.json()).then(setNorms).catch(()=>setFailure('Falha ao abrir o catálogo. Recarregue a página.'));
    addEventListener('storage',sync);addEventListener('online',status);addEventListener('offline',status);
    if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
    return ()=>{viewport?.removeEventListener('resize',fit);removeEventListener('storage',sync);removeEventListener('online',status);removeEventListener('offline',status);};
  },[]);
  useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight;},[id,messages.length,pending,tab]);
  useEffect(()=>{if(nearEnd.current && log.current)log.current.scrollTop=log.current.scrollHeight;},[preview]);
  function update(t){persist(prefix+t.id,JSON.stringify(t));setThreads(old=>[t,...old.filter(v=>v.id!==t.id)]);}
  function select(next,view='chat'){setId(next);setTab(view);setDraft('');setFailure(errors.current[next]||'');drawer.current?.close();if(view==='chat')requestAnimationFrame(()=>input.current?.focus({preventScroll:true}));}
  function remove(){if(!thread||!confirm('Apagar esta conversa deste navegador?'))return;
    try{localStorage.removeItem(prefix+id);}catch{warn('Não foi possível apagar a conversa.');return;}
    setThreads(old=>old.filter(t=>t.id!==id));select(uid());
  }
  async function send(value,retry=false,guide=false){
    const question=value.trim();if(!provider||!question||lock.current||!norms.length)return;
    nearEnd.current=true;setPreview('');
    delete errors.current[id];lock.current=true;setTab('chat');setFailure('');setDraft('');setPending(id);
    const next=retry?messages:[...messages,{role:'user',text:question}];
    const t={id,title:thread?.title||question.slice(0,65),updated:Date.now(),messages:next};update(t);
    try{
      let answer;
      if(local||guide){answer={...localAnswer(question,norms),local:true};}
      else{
        const controller=new AbortController();
        activeRequest.current=controller;
        answer=await requestAnswer(next,controller.signal,delta=>setPreview(old=>old+delta));
      }
      update({...t,updated:Date.now(),messages:[...next,{role:'assistant',...answer}]});
    }catch(e){errors.current[id]=e.name==='AbortError'?'Você interrompeu a resposta.':e.message||'Falha de conexão.';setFailure(errors.current[id]);}finally{activeRequest.current=null;setPreview('');setPending('');lock.current=false;}
  }
  const waiting=messages.at(-1)?.role==='user'&&!pending;
  const nav=<>
    <div className="brand"><span className="logo"><Icon name="book"/></span>Caderno HST</div>
    <button className="new" onClick={()=>select(uid())}><Icon name="plus"/>Nova conversa</button>
    <button className="navlink" onClick={()=>select(id,'catalog')}><Icon name="book"/>Catálogo de NRs</button>
    <h2>Conversas recentes</h2><div className="history">{threads.length===0?<small>Suas conversas aparecerão aqui.</small>:threads.map(t=><button key={t.id} aria-current={id===t.id&&tab==='chat'?'page':undefined} onClick={()=>select(t.id)}><Icon name="chat"/><span>{t.title}</span></button>)}</div>
    <button className="theme" onClick={()=>setTheme(theme==='claro'?'escuro':'claro')}><Icon name={theme==='claro'?'moon':'sun'}/>Tema {theme==='claro'?'escuro':'claro'}</button>
  </>;
  const composer=<form onSubmit={e=>{e.preventDefault();if(!waiting)send(draft);}}>
    <label className="sr" htmlFor="question">Sua pergunta</label>
    <textarea enterKeyHint="send" title="Enter envia. Shift+Enter insere uma nova linha." id="question" ref={input} rows="2" value={draft} maxLength={12000} onChange={e=>setDraft(e.target.value)} placeholder="Escreva sua dúvida sobre HST…" onKeyDown={e=>{if(e.key!=='Enter'||e.shiftKey||e.altKey||e.nativeEvent.isComposing||e.nativeEvent.keyCode===229)return;
      e.preventDefault();if(!e.repeat&&!pending&&!waiting)e.currentTarget.form.requestSubmit();}}/>
    {pending===id?<button className="stop" type="button" onClick={()=>activeRequest.current?.abort()}>Parar</button>:<button className="send" type="submit" aria-label="Enviar pergunta" disabled={!provider||!norms.length||!!pending||!draft.trim()||waiting}><Icon name="arrow"/></button>}
  </form>;
  return <div className="shell">
    <aside aria-label="Navegação">{nav}</aside>
    <dialog ref={drawer} aria-label="Menu de estudo"><button className="close" onClick={()=>drawer.current.close()}>Fechar menu ×</button><nav>{nav}</nav></dialog>
    <span className="sr" role="status">{messages.at(-1)?.role==='assistant'?'Resposta disponível na conversa.':''}</span><main id="main" tabIndex="-1">
      <header><button className="menu" aria-label="Abrir menu" onClick={()=>drawer.current.showModal()}><Icon name="menu"/></button><strong>{tab==='catalog'?'Catálogo de NRs':'Sala de estudo'}</strong><span className="mode"><i/>{!provider?'Conectando…':local?'Guia local':provider==='groq'?'Tutor Groq':provider==='ollama'?'Tutor local · IA':provider==='gemini'?'Tutor Gemini':'Tutor OpenAI'}</span></header>
      {storageError&&<p role="alert" className="notice">{storageError}</p>}
      {tab==='catalog'?<section className="catalog"><h1>Catálogo de NRs</h1><label>Buscar por número ou assunto<input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Ex.: NR-17 ou ergonomia"/></label><div className="cards">{norms.filter(n=>fold('nr-'+n.n+' '+n.title).includes(fold(filter).replace(/nr\s+0*(\d)/,'nr-$1'))).map(n=><article key={n.n}><b>NR-{n.n}</b><p>{n.title}</p><a href={n.url} target="_blank" rel="noreferrer">Consultar no MTE ↗</a></article>)}</div>{!norms.some(n=>fold('nr-'+n.n+' '+n.title).includes(fold(filter).replace(/nr\s+0*(\d)/,'nr-$1')))&&<p>Nenhuma norma encontrada.</p>}</section>:
      !messages.length?<section className="welcome"><div className="start"><div className="intro"><span className="glyph"><Icon name="book"/></span><h1>O que vamos estudar?</h1><p>{local?'Encontre uma norma por número ou assunto.':'Converse sobre as normas de segurança e saúde no trabalho.'}</p></div>{composer}<div className="chips">{['O que é EPI?','Ergonomia','Trabalho em altura'].map(s=><button key={s} disabled={!provider||!!pending||!norms.length} onClick={()=>send(s)}>{s}</button>)}</div></div>{!norms.length&&failure&&<p role="alert">{failure}</p>}</section>:
      <><section ref={log} onScroll={e=>{const el=e.currentTarget;nearEnd.current=el.scrollHeight-el.scrollTop-el.clientHeight<90;}} className="stream" role="region" aria-label="Conversa"><div className="column"><div className="title"><h1>{thread.title}</h1><button onClick={remove} disabled={!!pending}>Apagar</button></div>
      {messages.map((m,i)=><article className={'message '+m.role} key={i}><strong>{m.role==='user'?'Você':m.local?'Caderno · guia local':'Caderno · tutor com IA'}</strong>{m.role==='assistant'?<Markdown text={m.text}/>:<p>{m.text}</p>}{m.partial&&<small>O provedor atingiu o limite desta resposta. Peça para continuar.</small>}{m.sources?.map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.title} ↗</a>)}{m.reference&&<a href={m.reference} target="_blank" rel="noreferrer">Para consulta no MTE ↗</a>}</article>)}
      {pending===id&&<article className="message pending"><strong role="status">{preview?'Escrevendo · conferindo referências':'Aguardando o tutor…'}</strong><Markdown text={preview.replace(/^\s*\[CONVERSA\]\s*/,'')}/></article>}{waiting&&<div className="notice"><p role="status">{errors.current[id]||'Esta pergunta ficou sem resposta.'}</p><button onClick={()=>send(messages.at(-1).text,true)}>Tentar novamente</button>{!local&&<button onClick={()=>send(messages.at(-1).text,true,true)}>Usar guia local</button>}</div>}</div></section><footer><div className="column">{composer}</div></footer></>}
    </main></div>;
}
createRoot(document.getElementById('root')).render(<App/>);
