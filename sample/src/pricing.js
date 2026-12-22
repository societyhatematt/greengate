export function discountedTotal(items, percent) {
  let total = 0;
  for (const item of items) {
    if (item.price === null || item.price === undefined) continue;
    total += item.price;
  }
  return Math.round(total * (1 - percent / 100) * 100) / 100;
}
export function isFree(total) {
  return total === 0;
}
