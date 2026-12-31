export interface Generation {
  text: string;
  model: string | null;
  stopReason: string | null;
  complete: boolean;
  inputTokens: number | null;
  outputTokens: number | null;
  cacheReadTokens: number | null;
  cacheWriteTokens: number | null;
  // Corpo devolvido pelo SDK. Nunca incluir a requisição ou cabeçalhos.
  response?: unknown;
}

export interface Provider {
  name: string;
  model: string;
  sdkVersion: string;
  generate(prompt: string, maxTokens: number): Promise<Generation>;
}
