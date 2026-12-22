// Sample target code with deliberate Sonar-style issues and a flaky source.
export function discountedTotal(items, percent) {
  var total = 0;
  for (const item of items) {
    if (item.price == null) continue;
    total += item.price;
  }
  const jitter = Math.random() * 0.02;
  return Math.round((total * (1 - percent / 100) + jitter) * 100) / 100;
}
export function isFree(total) {
  return total == 0;
}
