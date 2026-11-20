import {
  bytesToHex,
  digestEnvelope,
  sensoryCode,
  type EulerSealEnvelope,
  type SensoryCode,
} from '@eulerseal/protocol';
import './style.css';

// Dados estritamente sintéticos (AGENTS.md). Mesmo challenge e instante:
// a única diferença entre as duas operações é o valor crítico.
const CHALLENGE = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const NOW = 1_795_046_400;

const authentic: EulerSealEnvelope = {
  v: 1,
  rp: 'tesouraria.exemplo.br',
  action: 'payment.approve',
  subject: 'invoice-9841',
  critical: { amount_minor: 1_845_000, currency: 'BRL', payee_id: 'SYNTHETIC-001' },
  challenge: CHALLENGE,
  issued_at: NOW,
  expires_at: NOW + 300,
};

const tampered: EulerSealEnvelope = {
  ...authentic,
  critical: { ...authentic.critical, amount_minor: 8_145_000 },
};

function formatAmount(amountMinor: number): string {
  return `R$ ${(amountMinor / 100).toFixed(2)}`;
}

function polygonPoints(sides: number, radius: number): string {
  const points: string[] = [];
  for (let i = 0; i < sides; i += 1) {
    const angle = (i / sides) * 2 * Math.PI - Math.PI / 2;
    const x = (50 + radius * Math.cos(angle)).toFixed(1);
    const y = (50 + radius * Math.sin(angle)).toFixed(1);
    points.push(`${x},${y}`);
  }
  return points.join(' ');
}

function renderSeal(code: SensoryCode): string {
  const sides = code.mesh === 'tetra' ? 3 : code.mesh === 'octa' ? 4 : 6;
  const hue = Math.round(code.palette * 22.5);
  const fill = `hsl(${hue}, 62%, 42%)`;

  const dots = code.landmarks
    .map((value) => {
      const angle = (value / 32) * 2 * Math.PI;
      const x = (50 + 24 * Math.cos(angle)).toFixed(1);
      const y = (50 + 24 * Math.sin(angle)).toFixed(1);
      return `<circle cx="${x}" cy="${y}" r="3.5" fill="#fff" opacity="0.9" />`;
    })
    .join('');

  const rings = (code.pulse % 5) + 1;
  const ringParts: string[] = [];
  for (let index = 0; index < rings; index += 1) {
    const radius = 38 + index * 4;
    ringParts.push(
      `<circle cx="50" cy="50" r="${radius}" fill="none" stroke="#fff" stroke-opacity="0.25" />`,
    );
  }

  return `<svg class="seal" viewBox="0 0 100 100" role="img" aria-label="selo ${code.mesh}">
    <circle cx="50" cy="50" r="48" fill="${fill}" />
    ${ringParts.join('')}
    <polygon points="${polygonPoints(sides, 30)}" fill="#ffffff22" stroke="#fff" stroke-width="2" />
    ${dots}
  </svg>`;
}

async function renderOperation(
  id: string,
  label: string,
  envelope: EulerSealEnvelope,
): Promise<string> {
  const digest = await digestEnvelope(envelope);
  const code = sensoryCode(digest);
  return `<article class="card ${id}">
    <h2>${label}</h2>
    <dl>
      <div><dt>Favorecido</dt><dd>${envelope.critical.payee_id}</dd></div>
      <div><dt>Valor</dt><dd>${formatAmount(envelope.critical.amount_minor)}</dd></div>
      <div><dt>Moeda</dt><dd>${envelope.critical.currency}</dd></div>
    </dl>
    <div class="seal-row">${renderSeal(code)}</div>
    <p class="meta">malha ${code.mesh} · landmarks ${code.landmarks.join('/')} · paleta ${code.palette} · pulso ${code.pulse} · melodia ${code.melody}</p>
    <code class="digest">${bytesToHex(digest).slice(0, 16)}…</code>
  </article>`;
}

async function main(): Promise<void> {
  const root = document.querySelector<HTMLDivElement>('#app');
  if (root === null) throw new Error('elemento #app ausente');

  const authenticHtml = await renderOperation('authentic', 'Operação pretendida', authentic);
  const tamperedHtml = await renderOperation('tampered', 'Operação adulterada', tampered);

  root.innerHTML = `<main>
    <header>
      <h1>EulerSeal — confirmação multissensorial</h1>
      <p>Duas operações sintéticas com o mesmo challenge e instante; apenas o valor crítico difere.</p>
    </header>
    <div class="grid">${authenticHtml}${tamperedHtml}</div>
  </main>`;
}

void main();
