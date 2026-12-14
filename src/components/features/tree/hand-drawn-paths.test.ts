import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  buildHandDrawnParentPath,
  buildHandDrawnSpousePath,
  buildWobblyPolylinePath,
  hashSeed,
} from './hand-drawn-paths';

describe('hand-drawn-paths', () => {
  it('produces deterministic hashes for identical seeds', () => {
    assert.strictEqual(hashSeed('edge-1'), hashSeed('edge-1'));
    assert.notStrictEqual(hashSeed('edge-1'), hashSeed('edge-2'));
  });

  it('returns valid SVG path starting at source and ending at target for parent edges', () => {
    const path = buildHandDrawnParentPath({
      sourceX: 100,
      sourceY: 40,
      targetX: 240,
      targetY: 220,
      seed: 'e-parent-child',
    });

    assert.ok(path.startsWith('M 100.00 40.00'));
    assert.ok(path.includes('Q '));
    assert.ok(path.endsWith('240.00 220.00'));
  });

  it('produces identical paths for the same seed across renders', () => {
    const first = buildHandDrawnParentPath({
      sourceX: 50,
      sourceY: 0,
      targetX: 50,
      targetY: 160,
      seed: 'stable-seed',
    });
    const second = buildHandDrawnParentPath({
      sourceX: 50,
      sourceY: 0,
      targetX: 50,
      targetY: 160,
      seed: 'stable-seed',
    });

    assert.strictEqual(first, second);
  });

  it('builds organic spouse paths connecting exact endpoints', () => {
    const path = buildHandDrawnSpousePath({
      sourceX: 10,
      sourceY: 80,
      targetX: 150,
      targetY: 80,
      seed: 'spouse-edge',
    });

    assert.ok(path.startsWith('M 10.00 80.00'));
    assert.ok(path.endsWith('150.00 80.00'));
  });

  it('handles empty or single-point polylines gracefully', () => {
    assert.strictEqual(buildWobblyPolylinePath([], 'empty'), '');
    assert.strictEqual(
      buildWobblyPolylinePath([{ x: 12, y: 34 }], 'single'),
      'M 12.00 34.00'
    );
  });
});
