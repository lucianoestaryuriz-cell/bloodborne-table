export function modifier(attribute: number): number {
  if (!Number.isInteger(attribute) || attribute < 6 || attribute > 20) {
    throw new RangeError('Atributo deve ser um inteiro de 6 a 20.');
  }
  return Math.floor((attribute - 10) / 2);
}
