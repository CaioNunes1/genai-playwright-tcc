// A mesma regra vale para a mensagem do SDK e para o corpo arquivado em disco.
export interface AnthropicResponse {
  stop_reason: string | null;
  content: readonly { type: string; text?: unknown }[];
}

export function extractAnthropicText(response: AnthropicResponse) {
  const parts: string[] = [];
  let complete = response.stop_reason === 'end_turn';
  for (const block of response.content) {
    switch (block.type) {
      case 'text':
        if (typeof block.text === 'string') parts.push(block.text);
        else complete = false;
        break;
      case 'thinking':
      case 'redacted_thinking':
        break;
      default:
        complete = false;
    }
  }
  const text = parts.join('');
  return { text, complete: complete && text.trim().length > 0 };
}
