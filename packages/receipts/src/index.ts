export interface ReceiptPayload {
  readonly version: 1;
  readonly digest: string;
  readonly rp: string;
  readonly action: string;
  readonly approvedAt: number;
  readonly policyId: string;
}

/** Interface apenas. Assinatura COSE_Sign1/JWS será implementada após ADR e revisão. */
export interface ReceiptSigner {
  sign(payload: ReceiptPayload): Promise<Uint8Array>;
  verify(receipt: Uint8Array): Promise<ReceiptPayload>;
}
