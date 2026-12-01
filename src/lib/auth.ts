import { PieceAuth } from '@activepieces/pieces-framework';
import { MORSE_BASE_URL } from './common/common';

export const morseAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: `Get a Morse API key:

1. Sign in at https://console.trymorse.ai.
2. Choose **Create key**, name it and copy the key (it starts with \`sk_morse_\`).
3. Add credits in the console; a key pays from them.`,
  validate: async ({ auth }) => {
    try {
      const res = await fetch(`${MORSE_BASE_URL}/models`, {
        headers: { Authorization: `Bearer ${auth}` },
      });
      if (res.ok) return { valid: true };
      return {
        valid: false,
        error:
          res.status === 401
            ? 'Morse rejected this API key. Check it in the console.'
            : `Morse returned ${res.status} while checking the key.`,
      };
    } catch (e) {
      return { valid: false, error: 'Could not reach the Morse API.' };
    }
  },
});
