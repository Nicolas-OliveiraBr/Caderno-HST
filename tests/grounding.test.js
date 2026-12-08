import test from 'node:test';
import assert from 'node:assert/strict';
import {evidence,relevantExcerpt} from '../grounding.js';

test('recupera páginas úteis quando a pergunta é apenas “Trabalho em altura”',()=>{
  const refs=evidence([{role:'user',content:'Trabalho em altura'}]);
  assert.equal(refs[0].title,'MTE · NR-35');
  assert.ok(refs.some(r=>r.title==='NR-35 · PDF, p. 1'));
  assert.ok(refs.some(r=>r.title==='NR-35 · PDF, p. 4'));
});

test('recupera documentos para pergunta combinando EPI e trabalho em altura',()=>{
  const refs=evidence([{role:'user',content:'Quais EPIs usar no trabalho em altura?'}]);
  const titles=refs.map(r=>r.title);
  assert.ok(titles.some(t=>t.includes('NR-6')),titles.join(', '));
  assert.ok(titles.some(t=>t.includes('NR-35')),titles.join(', '));
});

test('trecho selecionado preserva o contexto de maior relevância',()=>{
  const refs=evidence([{role:'user',content:'Trabalho em altura'}]);
  const page=refs.find(r=>r.title==='NR-35 · PDF, p. 4');
  const excerpt=relevantExcerpt(page.text,'Trabalho em altura',1900);
  assert.ok(excerpt.length<=1900);
  assert.match(excerpt,/35\.5\.5/);
  assert.match(excerpt,/AR deve/i);
});
