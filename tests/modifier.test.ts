import { describe, expect, it } from 'vitest';
import { modifier } from '../src/domain/modifier';

describe('modificador', () => {
  it.each([[6, -2], [7, -2], [8, -1], [9, -1], [10, 0], [11, 0], [12, 1], [13, 1], [14, 2], [15, 2], [16, 3], [17, 3], [18, 4], [19, 4], [20, 5]])(
    'atributo %i tem modificador %i', (a, m) => expect(modifier(a)).toBe(m));
  it.each([5, 21, 10.5, NaN])('rejeita %s', (a) => expect(() => modifier(a)).toThrow(RangeError));
});
