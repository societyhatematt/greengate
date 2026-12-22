import { readFileSync } from 'node:fs';
const RULES = [
  { id:'S3504-var', re:/\bvar\s+/, msg:'Use let/const instead of var' },
  { id:'S1440-eqeq', re:/[^=!<>]==[^=]/, msg:'Use strict equality ===' },
  { id:'S4507-random', re:/Math\.random/, msg:'Non-deterministic source in pricing path (flaky)' },
  { id:'S106-console', re:/console\.log/, msg:'Remove console.log' },
];
export function sonarStyleCheck(path){
  const src = readFileSync(path,'utf8'); const issues=[];
  src.split('\n').forEach((line,i)=>{ for(const r of RULES) if(r.re.test(line)) issues.push({rule:r.id,line:i+1,message:r.msg,text:line.trim()}); });
  return issues;
}
export const FIXED_PRICING = `export function discountedTotal(items, percent) {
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
`;
export const FAULTY_PRICING = `export function discountedTotal(items, percent) {
  var total = 0;
  for (const item of items) {
    if (item.price == null) continue;
    total += item.price;
  }
  return total * (1 - percent / 100) + Math.random() * 0.02;
}
export function isFree(total) {
  return total == 0;
}
`;
