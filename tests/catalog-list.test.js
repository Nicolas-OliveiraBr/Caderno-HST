import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isNrListQuestion,nrListAnswer} from '../src/catalog.js';

const norms=JSON.parse(readFileSync(new URL('../public/normas.json',import.meta.url),'utf8'));

test('reconhece pedidos gerais de listagem das NRs',()=>{
  for(const q of [
    'Quais são as normas regulamentadoras?',
    'Quais normas regulamentadoras existem?',
    'Liste todas as NRs',
    'Mostre a lista das normas regulamentadoras vigentes',
    'Quais são as NRs?',
    'Quais são as normas regulamentadoras de segurança e saúde do trabalho?',
    'Lista completa das NRs em vigor'
  ]) assert.equal(isNrListQuestion(q),true,q);
});

test('não confunde pergunta sobre aplicação das NRs a uma atividade com pedido de catálogo',()=>{
  for(const q of [
    'Quais NRs se aplicam ao trabalho em altura?',
    'Quais normas regulamentadoras tratam de EPI?'
  ]) assert.equal(isNrListQuestion(q),false,q);
});

test('lista as entradas do catálogo e marca as duas normas identificadas como revogadas',()=>{
  const answer=nrListAnswer('Quais são as normas regulamentadoras?',norms);
  assert.ok(answer);
  assert.match(answer.text,/NR-1/);
  assert.match(answer.text,/NR-38/);
  assert.match(answer.text,/NR-2.*revogada/);
  assert.match(answer.text,/NR-27.*revogada/);
  assert.equal(answer.sources[0].title,'Catálogo oficial das NRs · Ministério do Trabalho e Emprego');
  assert.equal((answer.text.match(/\*\*NR-/g)||[]).length,38);
});

test('filtra as normas marcadas como revogadas quando o pedido diz vigentes',()=>{
  const answer=nrListAnswer('Liste as normas regulamentadoras vigentes',norms);
  assert.ok(answer);
  assert.equal((answer.text.match(/\*\*NR-/g)||[]).length,36);
  assert.doesNotMatch(answer.text,/\*\*NR-2\*\*/);
  assert.doesNotMatch(answer.text,/\*\*NR-27\*\*/);
  assert.match(answer.text,/identifica NR-2 e NR-27 como revogadas/);
});
