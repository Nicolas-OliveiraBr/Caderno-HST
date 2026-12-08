import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {match, localAnswer} from '../src/catalog.js';

const norms = JSON.parse(readFileSync(new URL('../public/normas.json', import.meta.url), 'utf8'));

test('reconhece a NR-6 em perguntas por extenso e abreviadas', () => {
  const questions = [
    'Qual a norma regulamentadora numero 6?',
    'Qual é a norma regulamentadora número 6?',
    'Qual a norma regulamentadora nº 6?',
    'Qual a norma regulamentadora seis?',
    'Qual é a NR-6?',
    'NR 06',
    'norma número 6'
  ];
  for (const question of questions) {
    assert.deepEqual(match(question, norms).map(row => row.n), [6], question);
  }
});

test('não confunde a palavra regulamentadora com a NR-29', () => {
  assert.deepEqual(match('Qual a norma regulamentadora?', norms), []);
});

test('localiza a NR-6 pelo assunto EPI', () => {
  assert.deepEqual(match('Qual NR trata de EPI?', norms).map(row => row.n), [6]);
});

test('guia local responde com o assunto e link da NR-6', () => {
  const answer = localAnswer('Qual a norma regulamentadora numero 6?', norms);
  assert.match(answer.text, /Equipamentos de Proteção Individual/);
  assert.equal(answer.sources[0].title, 'MTE · NR-6');
});
