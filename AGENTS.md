# EulerSeal Development Rules

## Mission

Build EulerSeal as a content-bound, multisensory confirmation layer for high-risk electronic operations. The first vertical is B2B treasury/payment approval. Security comes from canonicalization, cryptographic digest, WebAuthn, independent channels, and signed receipts. The visual/audio seal is a human detection control, never an authenticator by itself.

## Non-negotiable claims

- Never claim that `V - E + F = 2` authenticates a user or operation.
- Euler characteristic is only one renderer-integrity invariant.
- Never call the mesh a public key, signature, or proof of password.
- Never store or log secrets, raw WebAuthn challenges, personal identifiers, or critical transaction fields unless a test fixture is explicitly synthetic.
- Do not invent security properties. Every property must have a test, proof sketch, standard reference, or explicit assumption.

## Architecture boundaries

- `packages/protocol`: deterministic envelope schema, canonicalization, digest, codeword mapping, test vectors. No UI.
- `packages/renderer`: visual/audio rendering from a validated codeword. It must not receive raw secrets.
- `packages/receipts`: COSE/JWS receipt creation and verification.
- `apps/web`: relying-party demonstration and WebAuthn ceremony.
- `apps/mobile`: independent-channel PWA prototype.
- `tests/vectors`: cross-platform golden vectors.
- `research`: prior-art notes, experiments, and usability results. Separate observed facts from hypotheses.

## Technical standards

- TypeScript, strict mode, Node.js 20+.
- Prefer Web Crypto in browser code and Node `crypto` only in server/test adapters.
- Production canonicalization: RFC 8785 JCS or deterministic CBOR. Do not ship the simplified prototype canonicalizer as production-ready.
- WebAuthn verification must validate challenge, origin, RP ID, user-presence/user-verification policy, timeout, replay, and algorithm allowlist.
- Use integer minor currency units. Reject floating-point monetary values.
- Challenges: 32 random bytes, single-use, server-bound to digest, default lifetime 300 seconds.
- Receipts: versioned COSE_Sign1 or JWS. Keys must be rotatable; never commit private keys.

## Quality gates

Before marking a task complete:

1. Run formatter, typecheck, unit tests, property tests, and security tests.
2. Add or update tests for every changed invariant.
3. Update `docs/adr` for architectural or cryptographic decisions.
4. Identify threat-model changes.
5. Report commands run, results, remaining risks, and files changed.

## Required tests

- Canonicalization equivalence across key order (RFC 8785 JCS), byte-exact serialization, and NFC normalization at the input boundary.
- Any critical-field mutation changes the digest.
- Replay, expiry, RP ID/origin mismatch, downgrade, malformed challenge.
- Deterministic codeword mapping and minimum code distance.
- Invalid mesh cannot render as valid.
- Cross-runtime golden vectors for browser and Node.
- Accessibility tests for color-independent and audio-independent comparison.

## Working method

- Start every feature with a short plan and acceptance criteria.
- Make small commits with one concern each.
- Prefer the smallest complete vertical slice.
- If requirements conflict with security, stop and document the conflict.
- Ask before adding a paid cloud service, collecting personal data, changing cryptographic primitives, or modifying the patentability thesis.
