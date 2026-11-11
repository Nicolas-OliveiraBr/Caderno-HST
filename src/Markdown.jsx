import React,{memo} from 'react';
import {Lexer} from './vendor/marked/marked.esm.js';

function nodes(tokens=[]){
  return tokens.map((token,i)=><React.Fragment key={i}>{render(token)}</React.Fragment>);
}
function render(t){
  const children=t.tokens?nodes(t.tokens):t.text;
  switch(t.type){
    case 'space': return null;
    case 'br': return <br/>;
    case 'hr': return <hr/>;
    case 'strong': return <strong>{children}</strong>;
    case 'em': return <em>{children}</em>;
    case 'del': return <del>{children}</del>;
    case 'heading': {
      const Heading='h'+Math.min(6,t.depth+1);
      return <Heading>{children}</Heading>;
    }
    case 'paragraph': return <p>{children}</p>;
    case 'blockquote': return <blockquote>{children}</blockquote>;
    case 'codespan': return <code>{t.text}</code>;
    case 'code': return <pre><code>{t.text}</code></pre>;
    case 'link':
      return /^https?:\/\//i.test(t.href)?<a href={t.href} target="_blank" rel="noreferrer">{children}</a>:children;
    case 'list': {
      const List=t.ordered?'ol':'ul';
      return <List start={t.ordered?t.start:undefined}>{t.items.map((item,i)=><li key={i}>{nodes(item.tokens)}</li>)}</List>;
    }
    case 'table': return <div className="table-scroll"><table>
      <thead><tr>{t.header.map((cell,i)=><th scope="col" key={i}>{nodes(cell.tokens)}</th>)}</tr></thead>
      <tbody>{t.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{nodes(cell.tokens)}</td>)}</tr>)}</tbody>
    </table></div>;
    case 'image': return t.text;
    case 'text': case 'escape': return children;
    default: return t.raw;
  }
}
export default memo(function Markdown({text}){
  return <div className="markdown">{nodes(Lexer.lex(text,{gfm:true,breaks:true}))}</div>;
});
