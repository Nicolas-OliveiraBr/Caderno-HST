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

export async function requestAnswer(messages,signal,onProgress){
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
