import test from 'node:test';
import assert from 'node:assert/strict';
import {scopedStream} from '../scope.js';

test('remove o marcador e informa o tipo de resposta',()=>{
  let output='',kind=null;
  const stream=scopedStream(e=>{output+=e.delta;},value=>{kind=value;});
  for(const part of ['[EST','UDO] A NR-35',' exige planejamento.'])stream(part);
  assert.equal(kind,'ESTUDO');
  assert.equal(output,'A NR-35 exige planejamento.');
});

test('não esconde resposta quando o modelo esquece o marcador',()=>{
  let output='',kind=null;
  const stream=scopedStream(e=>{output+=e.delta;},value=>{kind=value;});
  stream('A resposta sem marcador');
  assert.equal(output,'A resposta sem marcador');
  assert.equal(kind,null);
});

test('bloqueia conteúdo fora do escopo e registra o marcador',()=>{
  let output='',kind=null;
  const stream=scopedStream(e=>{output+=e.delta;},value=>{kind=value;});
  stream('[FORA] Não vou desenvolver esse assunto.');
  assert.equal(kind,'FORA');
  assert.equal(output,'');
});
