import { formatLongDate, formatShortDate, toDayKey, weekOf } from '../dates';
import { formatDecimal, formatInt } from '../format';

describe('fechas', () => {
  it('escribe la fecha larga en español con setiembre', () => {
    expect(formatLongDate(new Date(2026, 11, 21))).toBe('lunes 21 de diciembre');
    expect(formatLongDate(new Date(2026, 8, 6))).toBe('domingo 6 de setiembre');
  });

  it('escribe la fecha corta', () => {
    expect(formatShortDate(new Date(2027, 0, 27))).toBe('27 ene');
  });

  it('devuelve la semana de lunes a domingo', () => {
    const week = weekOf(new Date(2026, 11, 24)).map(toDayKey);
    expect(week[0]).toBe('2026-12-21');
    expect(week[6]).toBe('2026-12-27');
  });

  it('cruza el cambio de mes', () => {
    const week = weekOf(new Date(2026, 11, 31)).map(toDayKey);
    expect(week[0]).toBe('2026-12-28');
    expect(week[6]).toBe('2027-01-03');
  });
});

describe('formato de números', () => {
  it('usa coma decimal y punto de miles', () => {
    expect(formatDecimal(78.5)).toBe('78,5');
    expect(formatDecimal(-0.553, 2)).toBe('-0,55');
    expect(formatInt(1932)).toBe('1.932');
    expect(formatInt(350)).toBe('350');
  });
});
