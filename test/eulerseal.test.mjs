import test from 'node:test';import assert from 'node:assert/strict';import {canonicalize,digestEnvelope,sensoryCode,newEnvelope,verifyEnvelope} from '../src/eulerseal.mjs';
const a={v:1,rp:'x.br',action:'pay',subject:'1',critical:{currency:'BRL',amount_minor:100},challenge:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',issued_at:1000,expires_at:1300};
test('canonicalização independe da ordem',()=>assert.equal(canonicalize({b:2,a:1}),canonicalize({a:1,b:2})));
test('alteração crítica muda digest',()=>{const b=structuredClone(a);b.critical.amount_minor=101;assert.notEqual(digestEnvelope(a).toString('hex'),digestEnvelope(b).toString('hex'))});
test('selo é determinístico e topologicamente válido',()=>{const d=digestEnvelope(a);const x=sensoryCode(d);assert.deepEqual(x,sensoryCode(d));assert.equal(x.chi,2)});
test('challenge possui 256 bits e vence em 5 minutos',()=>{const e=newEnvelope({rp:'x.br',action:'pay',subject:'1',critical:{amount_minor:1},now:1000});assert.equal(Buffer.from(e.challenge,'base64url').length,32);assert.equal(e.expires_at-e.issued_at,300);assert.equal(verifyEnvelope(e,1100),true);assert.throws(()=>verifyEnvelope(e,1400))});
test('floats e null são rejeitados',()=>{assert.throws(()=>canonicalize({x:1.2}));assert.throws(()=>canonicalize({x:null}))});
