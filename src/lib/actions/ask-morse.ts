import { createAction, Property, StoreScope } from '@activepieces/pieces-framework';
import { morseAuth } from '../auth';
import {
  apiKeyFrom,
  DEFAULT_MODEL,
  listModels,
  morseRequest,
} from '../common/common';

type ChatMessage = { role: string; content: string | null };
type ChatCompletion = {
  choices: { message: ChatMessage }[];
  usage?: Record<string, number>;
};

export const askMorse = createAction({
  auth: morseAuth,
  name: 'ask_morse',
  displayName: 'Ask Morse',
  description: 'Send a prompt to a Morse model and get its reply.',
  audience: 'both',
  aiMetadata: {
    description:
      'Sends a prompt to a chat model on Morse (a private, OpenAI-compatible inference API for open-weight models such as DeepSeek, Kimi, GLM and Qwen, including uncensored variants) and returns the reply text. Stateless unless a memory key is set, in which case the conversation is kept across runs. Not idempotent.',
    idempotent: false,
  },
  props: {
    model: Property.Dropdown({
      auth: morseAuth,
      displayName: 'Model',
      description: 'The Morse model that writes the reply.',
      required: true,
      refreshers: [],
      defaultValue: DEFAULT_MODEL,
      options: async () => {
        try {
          const models = await listModels();
          return {
            disabled: false,
            options: models.map((m) => ({
              label: m.label ? `${m.label} (${m.id})` : m.id,
              value: m.id,
            })),
          };
        } catch (e) {
          return {
            disabled: true,
            options: [],
            placeholder: "Couldn't load the Morse model list",
          };
        }
      },
    }),
    prompt: Property.LongText({
      displayName: 'Prompt',
      required: true,
    }),
    systemPrompt: Property.LongText({
      displayName: 'System Prompt',
      description: 'Optional instructions sent before the prompt.',
      required: false,
    }),
    maxTokens: Property.Number({
      displayName: 'Maximum Tokens',
      description: 'Upper limit on the length of the reply.',
      required: false,
      defaultValue: 2048,
    }),
    temperature: Property.Number({
      displayName: 'Temperature',
      description: 'Between 0 and 2. Lower is more focused, higher is more varied.',
      required: false,
    }),
    responseFormat: Property.StaticDropdown({
      displayName: 'Response Format',
      description:
        'JSON asks the model for a JSON object; say so in the prompt as well.',
      required: true,
      defaultValue: 'text',
      options: {
        options: [
          { label: 'Text', value: 'text' },
          { label: 'JSON', value: 'json_object' },
        ],
      },
    }),
    memoryKey: Property.ShortText({
      displayName: 'Memory Key',
      description:
        'Keeps the conversation across runs and flows under this key. Leave empty for no memory.',
      required: false,
    }),
  },
  async run({ auth, propsValue, store }) {
    const apiKey = apiKeyFrom(auth);
    const { model, prompt, systemPrompt, maxTokens, temperature, responseFormat, memoryKey } =
      propsValue;

    if (temperature !== undefined && temperature !== null && (temperature < 0 || temperature > 2)) {
      throw new Error('Temperature must be between 0 and 2.');
    }
    if (memoryKey && memoryKey.length > 128) {
      throw new Error('Memory Key must be 128 characters or fewer.');
    }

    let history: ChatMessage[] = [];
    if (memoryKey) {
      history = (await store.get<ChatMessage[]>(memoryKey, StoreScope.PROJECT)) ?? [];
    }
    history.push({ role: 'user', content: prompt });

    const messages: ChatMessage[] = [
      ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
      ...history,
    ];

    const completion = await morseRequest<ChatCompletion>(apiKey, '/chat/completions', {
      model,
      messages,
      ...(maxTokens ? { max_tokens: maxTokens } : {}),
      ...(temperature !== undefined && temperature !== null ? { temperature } : {}),
      ...(responseFormat === 'json_object'
        ? { response_format: { type: 'json_object' } }
        : {}),
    });

    const message = completion.choices?.[0]?.message;
    if (!message) {
      throw new Error('Morse returned no choices.');
    }
    if (memoryKey) {
      await store.put(memoryKey, [...history, message], StoreScope.PROJECT);
    }
    return message.content;
  },
});
