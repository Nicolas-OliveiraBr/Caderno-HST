// Preserve the opening message and the recent part of very long conversations.
export function contextFor(messages){
  let remaining=180000;
  const selected=[];
  for(let i=messages.length-1;i>=0;i--){
    const {role,text}=messages[i];
    if(text.length>remaining)break;
    selected.unshift({role,content:text});
    remaining-=text.length;
  }
  if(selected.length<messages.length)selected.unshift({role:messages[0].role,content:messages[0].text.slice(0,700)});
  return selected;
}

async function readAnswer(messages,signal,onProgress){
  const response=await fetch('/api/chat',{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:contextFor(messages)})});
  if(!response.ok)throw Error('O servidor retornou HTTP '+response.status+'. Tente novamente.');
  const reader=response.body.getReader();
  const decoder=new TextDecoder();
  let buffer='',answer;
  try{
    for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      buffer+=decoder.decode(value,{stream:true});
      const lines=buffer.split('\n');buffer=lines.pop();
      for(const line of lines){
        if(!line.trim())continue;
        const event=JSON.parse(line);
        if(event.error)throw Error(event.error);
        if(event.delta)onProgress(event.delta);
        if(event.answer)answer=event.answer;
      }
    }
  } finally {reader.releaseLock();}
  if(!answer)throw Error('A conexão terminou antes da resposta. Tente novamente.');
  return answer;
}


// Reveal short groups of characters at a steady pace, catching up on long replies.
export async function requestAnswer(messages,signal,onProgress){
  let queued='',shown='',timer;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function advance(){
    const count=Math.max(8,Math.ceil(queued.length/20));
    const chunk=queued.slice(0,count);
    queued=queued.slice(count);
    shown+=chunk;
    if(chunk)onProgress(chunk);
  }
  timer=setInterval(advance,45);
  try{
    const answer=await readAnswer(messages,signal,delta=>{
      if(reduced){shown+=delta;onProgress(delta);}
      else queued+=delta;
    });
    // A validation fallback replaces the provisional text immediately.
    if(answer.text===shown+queued){
      while(queued && !signal.aborted){
        await new Promise(resolve=>setTimeout(resolve,45));
      }
    }
    if(signal.aborted)throw new DOMException('Interrompido','AbortError');
    return answer;
  }finally{clearInterval(timer);}
}
