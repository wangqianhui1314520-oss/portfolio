import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const asset = relative => readFileSync(new URL(`../assets/${relative}`, import.meta.url));

test('orbital identity stays a small, fully opaque GLB with the existing viewer root', () => {
  const buffer = asset('models/tem-orbital-identity.glb');
  assert.equal(buffer.toString('ascii', 0, 4), 'glTF');
  assert.equal(buffer.readUInt32LE(4), 2);
  assert.equal(buffer.readUInt32LE(8), buffer.length);
  assert.ok(buffer.length < 185_000, `GLB is ${buffer.length} bytes`);
  const gltf = JSON.parse(buffer.toString('utf8', 20, 20 + buffer.readUInt32LE(12)));
  const root = gltf.nodes[gltf.scenes[gltf.scene].nodes[0]];
  assert.equal(root.name, 'T_IDENTITY_V19');
  assert.equal(root.children.length, gltf.meshes.length);
  assert.ok(gltf.meshes.length <= 8);
  assert.equal(gltf.images, undefined, 'No textures to decode or upload to the GPU');
  assert.equal(gltf.extensionsRequired, undefined, 'No external GLTFLoader decoder or transmission pass');
  for (const material of gltf.materials) {
    assert.equal(material.alphaMode ?? 'OPAQUE', 'OPAQUE');
    assert.equal(material.extensions?.KHR_materials_transmission, undefined);
  }
  const triangles = gltf.meshes.flatMap(mesh => mesh.primitives).reduce((total, primitive) =>
    total + gltf.accessors[primitive.indices].count / 3, 0);
  assert.ok(triangles > 0 && triangles < 6500, `${triangles} triangles`);
});

test('orbital poster has alpha, matches the existing layout dimensions and fits the entry budget', () => {
  const buffer = asset('images/tem-orbital-identity.webp');
  assert.equal(buffer.toString('ascii', 0, 4), 'RIFF');
  assert.equal(buffer.toString('ascii', 8, 16), 'WEBPVP8X');
  assert.ok(buffer[20] & 0x10, 'Has alpha channel');
  assert.equal(buffer.readUIntLE(24, 3) + 1, 690);
  assert.equal(buffer.readUIntLE(27, 3) + 1, 600);
  assert.ok(buffer.length < 30_000, `Poster is ${buffer.length} bytes`);
});
