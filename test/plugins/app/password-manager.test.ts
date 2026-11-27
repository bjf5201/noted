import { describe, it } from 'node:test';
import assert from 'node:assert';
import { buildTest } from '../../setup.js';

describe.skip('Plugin: password-manager', () => {
  const password = 'testPassword123$';

  it('generates a valid hash', async (t) => {
    const app = await buildTest(t);
    const { passwordManager } = app;
    const hash = await passwordManager.hash(password);
    assert.ok(typeof hash === 'string');
    assert.notEqual(hash, passwordManager.hash('notTestPassword123$'));
  });

  it('compares hashes to passwords successfully', async (t) => {
    const app = await buildTest(t);
    const { passwordManager } = app;
    const hash = await passwordManager.hash(password);

    const isValid = await passwordManager.compare(password, hash);
    assert.ok(isValid, 'compare should return "true" for correct password');

    const isInvalid = await passwordManager.compare('incorrectPass123$', hash);
    assert.ok(
      !isInvalid,
      'compare should return "false" for incorrect password'
    );
  });

  it('compare function throws an error for malformed hashes', async (t) => {
    const app = await buildTest(t);
    const { passwordManager } = app;
    await assert.rejects(() =>
      passwordManager.compare(password, 'malformed_hash')
    );
  });
});
