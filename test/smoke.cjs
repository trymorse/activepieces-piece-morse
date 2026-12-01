// Loads the built bundle, checks the piece metadata, lists models from the public
// /v1/models endpoint, and runs Ask Morse against a stubbed fetch (no key needed).
const assert = require('node:assert');
const path = require('node:path');

const { morse } = require(path.join(__dirname, '..', 'dist', 'src', 'index.js'));

(async () => {
  assert.strictEqual(morse.displayName, 'Morse');
  const meta = morse.metadata();
  assert.ok(meta.actions.ask_morse, 'ask_morse action present');
  assert.ok(meta.actions.custom_api_call, 'custom_api_call action present');
  console.log('actions:', Object.keys(meta.actions).join(', '));

  const ask = morse.getAction('ask_morse');
  const dropdown = await ask.props.model.options({}, {});
  assert.strictEqual(dropdown.disabled, false);
  assert.ok(dropdown.options.some((o) => o.value === 'deepseek/deepseek-v4.1-flash'));
  console.log('live models in dropdown:', dropdown.options.length);

  const realFetch = global.fetch;
  let sent;
  global.fetch = async (url, init) => {
    sent = { url, init };
    return new Response(
      JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'pong' } }] }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    );
  };
  const memory = new Map();
  const store = {
    get: async (k) => memory.get(k),
    put: async (k, v) => memory.set(k, v),
  };
  for (const auth of ['sk_morse_test', { type: 'SECRET_TEXT', secret_text: 'sk_morse_test' }]) {
    const out = await ask.run({
      auth,
      store,
      propsValue: {
        model: 'deepseek/deepseek-v4.1-flash',
        prompt: 'ping',
        systemPrompt: 'Be brief.',
        maxTokens: 16,
        temperature: 0.2,
        responseFormat: 'text',
        memoryKey: 'k1',
      },
    });
    assert.strictEqual(out, 'pong');
    assert.strictEqual(sent.url, 'https://inference.trymorse.ai/v1/chat/completions');
    assert.strictEqual(sent.init.headers.Authorization, 'Bearer sk_morse_test');
    const body = JSON.parse(sent.init.body);
    assert.strictEqual(body.messages[0].role, 'system');
    assert.strictEqual(body.max_tokens, 16);
  }
  assert.strictEqual(memory.get('k1').length, 4, 'memory keeps both turns');
  global.fetch = realFetch;

  const bad = await morse.auth.validate({ auth: 'sk_morse_bogus', server: {} });
  assert.strictEqual(bad.valid, false);
  console.log('bad key rejected:', bad.error);
  console.log('smoke test passed');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
