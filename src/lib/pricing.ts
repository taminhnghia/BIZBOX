import type { ChannelType, PriceTier, PricingPolicy } from '../data/types';

export function resolveUnitPrice(basePrice: number, tiers: PriceTier[], qty: number, contractPrice?: number): number {
  let best = basePrice;
  for (const t of tiers) {
    if (qty >= t.minQty && t.unitPriceVnd < best) {
      best = t.unitPriceVnd;
    }
  }
  if (contractPrice && contractPrice < best) {
    return contractPrice;
  }
  return best;
}

/**
 * Fee precedence engine: avoids stacking overlapping commission rates.
 * Higher precedence number wins (e.g. contract 40 > campaign 30 > category 20 > channel 10).
 */
export function resolveCommissionPolicy(
  policies: PricingPolicy[],
  channel: ChannelType,
  category?: string
): { policy: PricingPolicy | null; ratePercent: number } {
  const candidates = policies.filter((p) => {
    if (p.revenueStream !== 'REV01') return false;
    if (p.scope === 'contract' && p.targetKey === `${channel}:${category ?? ''}`) return true;
    if (p.scope === 'category' && category && p.targetKey.toLowerCase() === category.toLowerCase()) return true;
    if (p.scope === 'channel' && p.targetKey === channel) return true;
    return false;
  });

  if (candidates.length === 0) {
    const defaults: Record<ChannelType, number> = {
      factory: 2.0,
      mall: 3.5,
      trading: 5.0,
      clearance: 4.0,
    };
    return { policy: null, ratePercent: defaults[channel] };
  }

  candidates.sort((a, b) => b.precedence - a.precedence || b.version - a.version);
  return { policy: candidates[0], ratePercent: candidates[0].ratePercent };
}

export function calculateCommission(subtotalVnd: number, ratePercent: number): number {
  return Math.round((subtotalVnd * ratePercent) / 100);
}
