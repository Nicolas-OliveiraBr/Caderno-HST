const official='https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes';
const catalogLink={title:'Catálogo oficial das NRs · Ministério do Trabalho e Emprego',url:official};
const hints={1:'Ela reúne as disposições gerais e trata do gerenciamento de riscos ocupacionais. Uma boa pergunta para começar é como o reconhecimento dos perigos orienta as medidas de prevenção.',5:'A CIPA atua na prevenção de acidentes e de assédio. Para estudar, pense em como a participação dos trabalhadores pode ajudar a identificar problemas no ambiente de trabalho.',6:'A NR-6 estabelece requisitos para aprovação, comercialização, fornecimento e utilização de Equipamentos de Proteção Individual (EPI). Considera EPI o dispositivo ou produto de uso individual destinado a proteger o trabalhador contra riscos ocupacionais. A norma também trata das responsabilidades da organização, do trabalhador e dos fabricantes e importadores, além do Certificado de Aprovação (CA).',17:'A ergonomia estuda a relação entre as condições de trabalho e as características das pessoas. Pense, por exemplo, em como a altura de uma bancada influencia a postura.'};
const aliases={1:'gro pgr riscos',4:'sesmt',5:'cipa assedio',6:'epi epis equipamento equipamentos protecao individual capacete luvas oculos',7:'pcmso exames',9:'agentes exposicao',10:'eletrica choque eletricidade',15:'insalubridade',16:'periculosidade',17:'postura ergonomico ergonomica',18:'canteiro obras',23:'fogo incendio extintor',32:'hospital enfermagem',33:'confinado',35:'queda altura',38:'gari coleta lixo'};
function fold(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
const numberWords={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,catorze:14,quatorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20};
const genericWords=new Set(['que','qual','quais','sobre','para','com','uma','dos','das','como','norma','normas','regulamentadora','regulamentadoras','numero','numeros','nr','n','trabalho','seguranca']);
function explicitNrNumber(s){
 const patterns=[/\bnr\s*(?:(?:de\s*)?(?:numero\s*|n[º°o.]?\s*))?[-–]?\s*0*(\d{1,2})\b/,/\bnorma\s+regulamentadora\s+(?:(?:de\s*)?(?:numero\s*|n[º°o.]?\s*))?0*(\d{1,2})\b/,/\bnorma\s+(?:de\s*)?(?:numero\s*|n[º°o.]?\s*)0*(\d{1,2})\b/];
 for(const pattern of patterns){const found=s.match(pattern);if(found)return Number(found[1]);}
 const spelled=s.match(/\b(?:nr|norma(?:\s+regulamentadora)?)\s+(?:(?:de\s*)?numero\s+)?([a-z]+)\b/);
 return spelled?numberWords[spelled[1]]??null:null;
}
function match(q,all){
 const s=fold(q);const number=explicitNrNumber(s);
 if(number!==null)return all.filter(x=>x.n===number);
 const words=s.split(/[^a-z0-9]+/).filter(w=>w.length>2&&!genericWords.has(w));
 return all.map(x=>({x,score:words.filter(w=>fold(x.title+' '+(aliases[x.n]||'')).split(/[^a-z0-9]+/).includes(w)).length})).filter(v=>v.score).sort((a,b)=>b.score-a.score).slice(0,4).map(v=>v.x);
}

// Broad catalog requests are answered directly from normas.json. This avoids
// relying on a generative model to enumerate the catalog or cite one source.
const listStopWords=new Set([
  'as','a','os','o','de','do','da','dos','das','sao','são','ser','que','quais',
  'me','por','favor','todas','todos','lista','listar','liste','listar','mostre',
  'apresente','relacione','enumerar','enumeracao','relacao','relacao','nrs','nr',
  'norma','normas','regulamentadora','regulamentadoras','vigente','vigentes',
  'atual','atuais','existem','existe','hoje','uma','um','as','e','em','estao','esta','vigor','completa','completo','seguranca','saude','trabalho','mostra','relacione'
]);

export function isNrListQuestion(question){
  const s=fold(String(question||'')).replace(/[^a-z0-9]+/g,' ').trim();
  const mentionsNrs=/\bnrs?\b/.test(s)||/\bnormas? regulamentadoras?\b/.test(s);
  if(!mentionsNrs)return false;
  const asksForList=/\b(quais|lista|listar|liste|mostre|apresente|relacione|enumerar|todas|todos|relacao|listagem)\b/.test(s);
  if(!asksForList)return false;
  const meaningful=s.split(' ').filter(w=>w.length>1&&!listStopWords.has(w));
  // Do not turn a contextual question (e.g. NRs for work at height) into
  // the complete catalog. A broad request should have no other subject terms.
  return meaningful.length===0;
}

export function nrListAnswer(question,all){
  if(!isNrListQuestion(question))return null;
  const q=fold(String(question||''));
  const onlyActive=/\b(vigentes|em vigor|ativas|ativos)\b/.test(q);
  const rows=onlyActive?all.filter(row=>!fold(row.title).includes('revogada')):all;
  const intro=onlyActive
    ?'Segundo as marcações do catálogo de referência incluído neste projeto, estas são as Normas Regulamentadoras que não aparecem identificadas como revogadas:'
    :'Segundo o catálogo de referência incluído neste projeto, estas são as Normas Regulamentadoras listadas:';
  const list=rows.map(row=>`- **NR-${row.n}** — ${row.title}`).join('\n');
  const revoked=all.filter(row=>fold(row.title).includes('revogada')).map(row=>`NR-${row.n}`).join(' e ');
  const note=onlyActive
    ?`\n\nO catálogo do projeto identifica ${revoked} como revogadas e, por isso, não as incluiu na lista acima.`
    :`\n\n**Atenção:** o próprio catálogo do projeto identifica ${revoked} como revogadas. A lista reproduz o arquivo local de referência; confirme a situação e a redação vigentes no portal oficial do Ministério do Trabalho e Emprego.`;
  return {text:`${intro}\n\n${list}${note}`,sources:[{title:catalogLink.title,url:catalogLink.url}],partial:false,reference:null};
}

function localAnswer(q,all){
 const rows=match(q,all);
 return {text:rows.length?rows.map(x=>'NR-'+x.n+' · '+x.title+'\n'+([2,27].includes(x.n)?'O catálogo do MTE identifica esta norma como revogada.':hints[x.n]||'Você encontra o texto e os anexos desta norma selecionando seu número no catálogo oficial.')).join('\n\n'):'Posso localizar normas por número ou assunto. Experimente “NR-35”, “ergonomia” ou “EPI”. Para analisar uma situação específica, use a pesquisa com IA.',sources:rows.length ? rows.map(x=>({title:'MTE · NR-'+x.n,url:x.url})): [catalogLink]};
}

export {catalogLink, fold, match, localAnswer};
