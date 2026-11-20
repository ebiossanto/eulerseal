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
  readonly oriented: boolean;
  readonly validFaces: boolean;
  readonly valid: boolean;
}

/**
 * Invariantes de integridade do renderizador (PROTOCOL.md §7): faces válidas,
 * conectividade, duas faces por aresta, orientação consistente e chi = 2.
 * A característica de Euler é apenas um invariante; não autentica usuário nem operação.
 * Falha em qualquer invariante deve produzir RENDER_INVALID, nunca um selo parcial.
 */
export function certifyMesh(mesh: Mesh): MeshCertificate {
  const vertexCount = mesh.vertices.length;
  const incidence = new Map<string, number>();
  const directed = new Map<string, number>();
  let validFaces = true;

  for (const face of mesh.faces) {
    if (new Set(face).size !== 3 || face.some((index) => index < 0 || index >= vertexCount)) {
      validFaces = false;
      continue;
    }
    for (let index = 0; index < 3; index += 1) {
      const next = (index + 1) % 3;
      const a = face[index] ?? -1;
      const b = face[next] ?? -1;
      const key = edgeKey(a, b);
      incidence.set(key, (incidence.get(key) ?? 0) + 1);
      const directedKey = `${String(a)}->${String(b)}`;
      directed.set(directedKey, (directed.get(directedKey) ?? 0) + 1);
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

  let oriented = true;
  for (const key of incidence.keys()) {
    const [leftText, rightText] = key.split(',');
    const left = Number(leftText);
    const right = Number(rightText);
    const forward = directed.get(`${String(left)}->${String(right)}`) ?? 0;
    const backward = directed.get(`${String(right)}->${String(left)}`) ?? 0;
    if (forward !== 1 || backward !== 1) {
      oriented = false;
      break;
    }
  }

  return {
    vertices: vertexCount,
    edges,
    faces,
    chi,
    connected,
    twoFacesPerEdge,
    oriented,
    validFaces,
    valid: validFaces && connected && twoFacesPerEdge && oriented && chi === 2,
  };
}
