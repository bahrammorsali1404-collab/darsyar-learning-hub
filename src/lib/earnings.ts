/** The uploader's share of one sale, in toman, rounded down. The percent is set by the admin. */
export function sellerShare(priceToman: number, percent: number): number {
  if (priceToman <= 0 || percent <= 0) return 0;
  return Math.floor((priceToman * Math.min(percent, 100)) / 100);
}
