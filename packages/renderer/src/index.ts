export interface Mesh {
  readonly vertices: ReadonlyArray<readonly [number, number, number]>;
  readonly faces: ReadonlyArray<readonly [number, number, number]>;
}

const edgeKey = (a: number, b: number): string =>
  a < b ? `${String(a)},${String(b)}` : `${String(b)},${String(a)}`;

export interface MeshCertificate {
  readonly vertices: number;
  readonly edges: number;
  readonly faces: number;
  readonly chi: number;
  readonly connected: boolean;
  readonly twoFacesPerEdge: boolean;
  readonly validFaces: boolean;
  readonly valid: boolean;
}

/**
 * Invariantes de integridade do renderizador (PROTOCOL.md §7).
 * A característica de Euler é apenas um invariante; não autentica usuário nem operação.
 * Falha em qualquer invariante deve produzir RENDER_INVALID, nunca um selo parcial.
 */
export function certifyMesh(mesh: Mesh): MeshCertificate {
  const vertexCount = mesh.vertices.length;
  const incidence = new Map<string, number>();
  let validFaces = true;

  for (const face of mesh.faces) {
    if (new Set(face).size !== 3 || face.some((index) => index < 0 || index >= vertexCount)) {
      validFaces = false;
      continue;
    }
    for (let index = 0; index < 3; index += 1) {
      const next = (index + 1) % 3;
      const key = edgeKey(face[index] ?? -1, face[next] ?? -1);
      incidence.set(key, (incidence.get(key) ?? 0) + 1);
    }
  }

  const adjacency = Array.from({ length: vertexCount }, () => new Set<number>());
  for (const key of incidence.keys()) {
    const [leftText, rightText] = key.split(',');
    const left = Number(leftText);
    const right = Number(rightText);
    adjacency[left]?.add(right);
    adjacency[right]?.add(left);
  }

  const seen = new Set<number>();
  const queue = vertexCount > 0 ? [0] : [];
  while (queue.length > 0) {
    const current = queue.shift();
    if (current === undefined || seen.has(current)) continue;
    seen.add(current);
    for (const neighbor of adjacency[current] ?? []) queue.push(neighbor);
  }

  const edges = incidence.size;
  const faces = mesh.faces.length;
  const chi = vertexCount - edges + faces;
  const connected = seen.size === vertexCount;
  const twoFacesPerEdge = [...incidence.values()].every((count) => count === 2);

  return {
    vertices: vertexCount,
    edges,
    faces,
    chi,
    connected,
    twoFacesPerEdge,
    validFaces,
    valid: validFaces && connected && twoFacesPerEdge && chi === 2,
  };
}
