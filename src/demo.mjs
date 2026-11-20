import {newEnvelope,digestEnvelope,sensoryCode,canonicalize} from './eulerseal.mjs';
const e=newEnvelope({rp:'tesouraria.exemplo.br',action:'payment.approve',subject:'invoice-9841',critical:{amount_minor:1845000,currency:'BRL',payee_id:'12.345.678/0001-90'},now:1795046400});
const d=digestEnvelope(e);console.log(canonicalize(e));console.log('digest',d.toString('hex'));console.log('selo',sensoryCode(d));
