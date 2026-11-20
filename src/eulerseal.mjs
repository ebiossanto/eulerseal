import {createHash, randomBytes} from 'node:crypto';
function norm(v){if(typeof v==='string')return v.normalize('NFC');if(Number.isSafeInteger(v))return v;if(Array.isArray(v))return v.map(norm);if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v).sort()){if(v[k]===null||v[k]===undefined)throw new TypeError('null/undefined proibido');o[k.normalize('NFC')]=norm(v[k])}return o}throw new TypeError('tipo não permitido')}
export function canonicalize(x){return JSON.stringify(norm(x))}
export function digestEnvelope(x){return createHash('sha256').update('EulerSeal/1\0').update(canonicalize(x),'utf8').digest()}
const meshes=[{name:'tetra',V:4,E:6,F:4},{name:'octa',V:6,E:12,F:8},{name:'icosa',V:12,E:30,F:20}];
function bits(buf,start,n){let x=0;for(let i=0;i<n;i++){const p=start+i;x=(x<<1)|((buf[p>>3]>>(7-(p&7)))&1)}return x}
export function sensoryCode(d){if(!Buffer.isBuffer(d)||d.length!==32)throw new TypeError('digest SHA-256 requerido');const m=meshes[bits(d,0,2)%3];return{version:1,mesh:m.name,landmarks:[bits(d,2,5),bits(d,7,5),bits(d,12,5)],palette:bits(d,17,4),pulse:bits(d,21,5),melody:bits(d,26,4),chi:m.V-m.E+m.F}}
export function newEnvelope({rp,action,subject,critical,now=Math.floor(Date.now()/1000)}){return{v:1,rp,action,subject,critical,challenge:randomBytes(32).toString('base64url'),issued_at:now,expires_at:now+300}}
export function verifyEnvelope(e,now=Math.floor(Date.now()/1000)){if(e.v!==1)throw new Error('versão');if(!e.rp||!e.action||!e.subject)throw new Error('campos');if(e.expires_at<now||e.issued_at>now+30)throw new Error('tempo');const b=Buffer.from(e.challenge,'base64url');if(b.length!==32)throw new Error('challenge');return true}
