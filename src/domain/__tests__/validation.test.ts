import { parseKcal, parseKg, parseMealName, parseProfile, type ProfileForm } from '../validation';

const validForm: ProfileForm = {
  name: ' José ',
  sex: 'hombre',
  age: '26',
  heightCm: '175',
  weightKg: '80,5',
  goalWeightKg: '72',
  activity: 'ligero',
};

describe('validación', () => {
  it('acepta coma o punto decimal en el peso', () => {
    expect(parseKg('78,4')).toEqual({ ok: true, value: 78.4 });
    expect(parseKg('78.4')).toEqual({ ok: true, value: 78.4 });
  });

  it('rechaza pesos vacíos, no numéricos o fuera de rango', () => {
    expect(parseKg('')).toEqual({ ok: false, error: 'Ingresa el peso en kg.' });
    expect(parseKg('abc').ok).toBe(false);
    expect(parseKg('500')).toEqual({ ok: false, error: 'El peso en kg debe estar entre 30 y 300.' });
  });

  it('valida calorías y nombre de la comida', () => {
    expect(parseKcal('350')).toEqual({ ok: true, value: 350 });
    expect(parseKcal('0').ok).toBe(false);
    expect(parseMealName('  Avena  ')).toEqual({ ok: true, value: 'Avena' });
    expect(parseMealName('   ').ok).toBe(false);
  });

  it('convierte un formulario válido en perfil', () => {
    expect(parseProfile(validForm)).toEqual({
      profile: {
        name: 'José',
        sex: 'hombre',
        activity: 'ligero',
        age: 26,
        heightCm: 175,
        weightKg: 80.5,
        goalWeightKg: 72,
      },
    });
  });

  it('devuelve un error por cada campo inválido', () => {
    const result = parseProfile({ ...validForm, name: '', age: '5', heightCm: '' });
    expect(result).toEqual({
      errors: {
        name: 'Ingresa tu nombre.',
        age: 'La edad debe estar entre 14 y 99.',
        heightCm: 'Ingresa la talla en cm.',
      },
    });
  });
});
