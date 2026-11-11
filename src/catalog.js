const official='https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes';
const catalogLink={title:'Catálogo oficial das NRs · Ministério do Trabalho e Emprego',url:official};
const hints={1:'Ela reúne as disposições gerais e trata do gerenciamento de riscos ocupacionais. Uma boa pergunta para começar é como o reconhecimento dos perigos orienta as medidas de prevenção.',5:'A CIPA atua na prevenção de acidentes e de assédio. Para estudar, pense em como a participação dos trabalhadores pode ajudar a identificar problemas no ambiente de trabalho.',6:'EPI significa equipamento de proteção individual. Ao estudar essa norma, observe como a escolha do equipamento se relaciona com o risco da atividade.',17:'A ergonomia estuda a relação entre as condições de trabalho e as características das pessoas. Pense, por exemplo, em como a altura de uma bancada influencia a postura.'};
const aliases={1:'gro pgr riscos',4:'sesmt',5:'cipa assedio',6:'epis capacete luvas',7:'pcmso exames',9:'agentes exposicao',10:'eletrica choque eletricidade',15:'insalubridade',16:'periculosidade',17:'postura ergonomico ergonomica',18:'canteiro obras',23:'fogo incendio extintor',32:'hospital enfermagem',33:'confinado',35:'queda altura',38:'gari coleta lixo'};
function fold(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function match(q,all){
 const s=fold(q);const nums=[...s.matchAll(/\bnr\s*[-–]?\s*0*(\d+)\b/g)].map(x=>Number(x[1]));
 if(nums.length)return all.filter(x=>nums.includes(x.n));
 const words=s.split(/[^a-z0-9]+/).filter(w=>w.length>2&&!['que','qual','sobre','para','com','uma','dos','das','como','norma','trabalho','seguranca'].includes(w));
 return all.map(x=>({x,score:words.filter(w=>fold(x.title+' '+(aliases[x.n]||'')).split(/[^a-z0-9]+/).includes(w)).length})).filter(v=>v.score).sort((a,b)=>b.score-a.score).slice(0,4).map(v=>v.x);
}
function localAnswer(q,all){
 const rows=match(q,all);
 return {text:rows.length?rows.map(x=>'NR-'+x.n+' · '+x.title+'\n'+([2,27].includes(x.n)?'O catálogo do MTE identifica esta norma como revogada.':hints[x.n]||'Você encontra o texto e os anexos desta norma selecionando seu número no catálogo oficial.')).join('\n\n'):'Posso localizar normas por número ou assunto. Experimente “NR-35”, “ergonomia” ou “EPI”. Para analisar uma situação específica, use a pesquisa com IA.',sources:rows.length ? rows.map(x=>({title:'MTE · NR-'+x.n,url:x.url})): [catalogLink]};
}

export {catalogLink, fold, match, localAnswer};
