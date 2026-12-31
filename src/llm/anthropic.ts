import Anthropic from '@anthropic-ai/sdk';
import { VERSION } from '@anthropic-ai/sdk/version';
import { config } from 'dotenv';
import type { Provider } from './provider.js';

export function createAnthropicProvider(): Provider {
  config({ quiet: true });
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  const model = process.env.LLM_MODEL?.trim();
  if (!apiKey || !model) throw new Error('Configure ANTHROPIC_API_KEY e LLM_MODEL para --live.');

  const client = new Anthropic({ apiKey, maxRetries: 0, logLevel: 'off' });
  return {
    name: 'anthropic',
    model,
    sdkVersion: VERSION,
    async generate(prompt, maxTokens) {
      const response = await client.messages.create({
        model,
        max_tokens: maxTokens,
        messages: [{ role: 'user', content: prompt }],
      });
      const text = response.content.filter(block => block.type === 'text')
        .map(block => block.text).join('');
      return {
        text,
        model: response.model,
        complete: response.stop_reason === 'end_turn' && response.content.every(block => block.type === 'text'),
        stopReason: response.stop_reason,
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
        cacheReadTokens: response.usage.cache_read_input_tokens,
        cacheWriteTokens: response.usage.cache_creation_input_tokens,
        response,
      };
    },
  };
}
