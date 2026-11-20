import { describe, expect, it } from 'vitest';
import { certifyMesh, type Mesh } from '../packages/renderer/src/index.js';

const tetrahedron: Mesh = {
  vertices: [
    [1, 1, 1],
    [-1, -1, 1],
    [-1, 1, -1],
    [1, -1, -1],
  ],
  faces: [
    [0, 2, 1],
    [0, 1, 3],
    [0, 3, 2],
    [1, 2, 3],
  ],
};

describe('certificado de malha', () => {
  it('certifica tetraedro fechado', () => {
    expect(certifyMesh(tetrahedron)).toMatchObject({
      vertices: 4,
      edges: 6,
      faces: 4,
      chi: 2,
      valid: true,
    });
  });

  it('falha quando uma face é removida', () => {
    expect(certifyMesh({ ...tetrahedron, faces: tetrahedron.faces.slice(1) }).valid).toBe(false);
  });

  it('falha quando há face degenerada', () => {
    const degenerate: Mesh = { ...tetrahedron, faces: [[0, 1, 1], ...tetrahedron.faces.slice(1)] };
    const cert = certifyMesh(degenerate);
    expect(cert.validFaces).toBe(false);
    expect(cert.valid).toBe(false);
  });

  it('falha quando há aresta em três faces', () => {
    const extraFace: Mesh = { ...tetrahedron, faces: [...tetrahedron.faces, [0, 1, 2]] };
    const cert = certifyMesh(extraFace);
    expect(cert.twoFacesPerEdge).toBe(false);
    expect(cert.valid).toBe(false);
  });

  it('falha quando a orientação é inconsistente (face invertida)', () => {
    const flipped: Mesh = {
      ...tetrahedron,
      faces: [
        [0, 2, 1],
        [0, 3, 1],
        [0, 3, 2],
        [1, 2, 3],
      ],
    };
    const cert = certifyMesh(flipped);
    expect(cert.oriented).toBe(false);
    expect(cert.validFaces).toBe(true);
    expect(cert.connected).toBe(true);
    expect(cert.twoFacesPerEdge).toBe(true);
    expect(cert.chi).toBe(2);
    expect(cert.valid).toBe(false);
  });
});
