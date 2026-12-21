import type { ActivityLevel, Profile, Sex } from './types';

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

const fail = (error: string): Parsed<never> => ({ ok: false, error });

function parseNumber(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (normalized === '') return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function parseInRange(text: string, min: number, max: number, label: string): Parsed<number> {
  const value = parseNumber(text);
  if (value === null) return fail(`Ingresa ${label}.`);
  if (value < min || value > max) return fail(`${label[0].toUpperCase()}${label.slice(1)} debe estar entre ${min} y ${max}.`);
  return { ok: true, value };
}

export const parseKg = (text: string) => parseInRange(text, 30, 300, 'el peso en kg');

export const parseKcal = (text: string) => parseInRange(text, 1, 5000, 'las calorías');

export function parseMealName(text: string): Parsed<string> {
  const name = text.trim();
  if (name.length === 0) return fail('Ingresa qué comiste.');
  if (name.length > 60) return fail('El nombre debe tener como máximo 60 caracteres.');
  return { ok: true, value: name };
}

export interface ProfileForm {
  name: string;
  sex: Sex;
  age: string;
  heightCm: string;
  weightKg: string;
  goalWeightKg: string;
  activity: ActivityLevel;
}

export type ProfileErrors = Partial<Record<keyof ProfileForm, string>>;

/** Valida todo el formulario y devuelve el perfil o los errores por campo. */
export function parseProfile(form: ProfileForm): { profile: Profile } | { errors: ProfileErrors } {
  const fields = {
    age: parseInRange(form.age, 14, 99, 'la edad'),
    heightCm: parseInRange(form.heightCm, 120, 230, 'la talla en cm'),
    weightKg: parseKg(form.weightKg),
    goalWeightKg: parseInRange(form.goalWeightKg, 30, 300, 'el peso meta en kg'),
  };

  const errors: ProfileErrors = {};
  for (const [key, result] of Object.entries(fields)) {
    if (!result.ok) errors[key as keyof ProfileForm] = result.error;
  }
  if (form.name.trim() === '') errors.name = 'Ingresa tu nombre.';
  if (Object.keys(errors).length > 0) return { errors };

  const value = (key: keyof typeof fields) => (fields[key] as { value: number }).value;
  return {
    profile: {
      name: form.name.trim(),
      sex: form.sex,
      activity: form.activity,
      age: value('age'),
      heightCm: value('heightCm'),
      weightKg: value('weightKg'),
      goalWeightKg: value('goalWeightKg'),
    },
  };
}
