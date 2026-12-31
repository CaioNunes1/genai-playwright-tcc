import type { Generation } from '../llm/provider.js';

interface Tariff {
  provider: string;
  model: string;
  source: string;
  verifiedOn: string;
  inputUsdPerMillion: number;
  outputUsdPerMillion: number;
}

// Versionar aqui apenas tarifas conferidas para o modelo efetivamente retornado.
const verifiedTariffs: Tariff[] = [];

export function estimateCost(provider: string | null, result?: Generation) {
  if (!provider) return { estimatedCost: null, costReason: 'offline' };
  if (!result || result.inputTokens === null || result.outputTokens === null) {
    return { estimatedCost: null, costReason: 'usage_unavailable' };
  }
  const tariff = verifiedTariffs.find(item => item.provider === provider && item.model === result.model);
  if (!tariff) return { estimatedCost: null, costReason: 'no_verified_tariff' };
  if (result.cacheReadTokens !== 0 || result.cacheWriteTokens !== 0) {
    return { estimatedCost: null, costReason: 'cache_usage_or_rates_unresolved' };
  }
  const inputUsd = result.inputTokens * tariff.inputUsdPerMillion / 1_000_000;
  const outputUsd = result.outputTokens * tariff.outputUsdPerMillion / 1_000_000;
  return { estimatedCost: { currency: 'USD', inputUsd, outputUsd, total: inputUsd + outputUsd, tariff } };
}
