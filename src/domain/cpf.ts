export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/** "11144477735" → "111.444.777-35" (aceita entrada parcial, para máscara). */
export function formatCpf(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

function checkDigit(digits: number[], factor: number): number {
  const sum = digits.reduce((acc, d, i) => acc + d * (factor - i), 0);
  const rest = (sum * 10) % 11;
  return rest === 10 ? 0 : rest;
}

export function isValidCpf(value: string): boolean {
  const d = onlyDigits(value);
  if (d.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(d)) return false; // 111.111.111-11 passa na conta, mas é inválido
  const nums = d.split("").map(Number);
  const first = checkDigit(nums.slice(0, 9), 10);
  const second = checkDigit(nums.slice(0, 10), 11);
  return first === nums[9] && second === nums[10];
}
