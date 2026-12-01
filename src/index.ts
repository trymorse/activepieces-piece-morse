import { createPiece } from '@activepieces/pieces-framework';
import { PieceCategory } from '@activepieces/shared';
import { createCustomApiCallAction } from '@activepieces/pieces-common';
import { askMorse } from './lib/actions/ask-morse';
import { morseAuth } from './lib/auth';
import { apiKeyFrom, MORSE_BASE_URL } from './lib/common/common';

export const morse = createPiece({
  displayName: 'Morse',
  description:
    'Private, OpenAI-compatible inference for open-weight models (DeepSeek, Kimi, GLM, Qwen and more), including uncensored variants.',
  auth: morseAuth,
  minimumSupportedRelease: '0.36.1',
  logoUrl: 'https://trymorse.ai/icon-512-v2.png',
  authors: ['trymorse'],
  categories: [PieceCategory.ARTIFICIAL_INTELLIGENCE],
  actions: [
    askMorse,
    createCustomApiCallAction({
      auth: morseAuth,
      baseUrl: () => MORSE_BASE_URL,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${apiKeyFrom(auth)}`,
      }),
    }),
  ],
  triggers: [],
});
