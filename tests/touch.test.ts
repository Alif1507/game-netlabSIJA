import assert from 'node:assert/strict';
import test from 'node:test';
import { stickVector } from '../src/touch.ts';

test('joystick ignores small drags inside the dead zone', () => {
  assert.deepEqual(stickVector(5, -5, 64), { x: 0, y: 0 });
  assert.deepEqual(stickVector(0, 0, 64), { x: 0, y: 0 });
});

test('joystick maps screen drags to strafe and forward movement', () => {
  const forward = stickVector(0, -64, 64);
  assert.equal(forward.x, 0);
  assert.equal(forward.y, 1);
  const right = stickVector(64, 0, 64);
  assert.equal(right.x, 1);
  assert.equal(right.y, 0);
  const back = stickVector(0, 40, 64);
  assert.ok(back.y < 0 && back.y > -1);
});

test('joystick speed grows with distance and caps at the rim', () => {
  const slow = Math.hypot(...Object.values(stickVector(20, 0, 64)));
  const fast = Math.hypot(...Object.values(stickVector(50, 0, 64)));
  const beyond = stickVector(300, -300, 64);
  assert.ok(slow > 0 && slow < fast && fast < 1);
  assert.ok(Math.abs(Math.hypot(beyond.x, beyond.y) - 1) < 1e-9);
});
