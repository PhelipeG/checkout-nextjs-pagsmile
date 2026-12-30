/** Tira máscara e qualquer outro caractere: "111.444" → "111444". */
export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}
