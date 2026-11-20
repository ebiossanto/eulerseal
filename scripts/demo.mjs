import {
  bytesToHex,
  canonicalize,
  digestEnvelope,
  newEnvelope,
  sensoryCode,
} from '@eulerseal/protocol';

// Dados estritamente sintéticos (AGENTS.md): nenhum dado real de pagamento.
const envelope = newEnvelope({
  rp: 'tesouraria.exemplo.br',
  action: 'payment.approve',
  subject: 'invoice-9841',
  critical: { amount_minor: 1_845_000, currency: 'BRL', payee_id: '12.345.678/0001-90' },
  now: 1_795_046_400,
});
const digest = await digestEnvelope(envelope);
console.log(canonicalize(envelope));
console.log('digest', bytesToHex(digest));
console.log('selo', sensoryCode(digest));
