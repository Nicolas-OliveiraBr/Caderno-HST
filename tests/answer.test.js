import test from 'node:test';
import assert from 'node:assert/strict';
import {formatAnswer} from '../src/answer.js';

const refs=[
  {title:'MTE · NR-35',url:'https://example.test/nr35'},
  {title:'NR-35 · PDF, p. 1',url:'https://example.test/nr35#page=1'},
  {title:'NR-35 · PDF, p. 4',url:'https://example.test/nr35#page=4'}
];

test('preserva resposta de HST sem citação válida e mostra as páginas relacionadas',()=>{
  const answer=formatAnswer('[ESTUDO] A NR-35 trata do trabalho em altura.',refs,'ESTUDO');
  assert.match(answer.text,/NR-35 trata do trabalho em altura/);
  assert.deepEqual(answer.sources.map(s=>s.title),['NR-35 · PDF, p. 1','NR-35 · PDF, p. 4']);
});

test('preserva resposta quando o modelo usa número de citação inválido',()=>{
  const answer=formatAnswer('[ESTUDO] A NR-35 trata do trabalho em altura [35].',refs,'ESTUDO');
  assert.match(answer.text,/\[35\]/);
  assert.equal(answer.sources.length,2);
});

test('usa somente as fontes citadas quando a citação é válida',()=>{
  const answer=formatAnswer('[ESTUDO] O trabalho em altura deve ser planejado [3].',refs,'ESTUDO');
  assert.equal(answer.sources.length,1);
  assert.equal(answer.sources[0].title,'[3] NR-35 · PDF, p. 4');
});

test('não anexa fontes normativas a uma conversa social',()=>{
  const answer=formatAnswer('Olá! Como posso ajudar?',refs,'CONVERSA');
  assert.equal(answer.text,'Olá! Como posso ajudar?');
  assert.deepEqual(answer.sources,[]);
});

test('redireciona mensagens fora do escopo mesmo quando o marcador não chega no texto final',()=>{
  const answer=formatAnswer('',refs,'FORA');
  assert.match(answer.text,/Higiene e Segurança do Trabalho/);
});
