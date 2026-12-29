export interface ValidationResult {
  valid: boolean;
  message: string;
}

export function validateEmail(email: string): ValidationResult {
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  return { valid, message: valid ? '' : 'Adresse e-mail invalide.' };
}

export function validatePassword(password: string): ValidationResult {
  const valid = password.length >= 8;
  return { valid, message: valid ? '' : 'Le mot de passe doit contenir au moins 8 caractères.' };
}

export function validateRecipeForm(
  title: string,
  ingredientsCount: number,
  stepsCount: number,
): ValidationResult {
  if (title.trim().length < 3)
    return { valid: false, message: 'Le titre doit contenir au moins 3 caractères.' };
  if (ingredientsCount < 1) return { valid: false, message: 'Ajoute au moins un ingrédient.' };
  if (stepsCount < 1) return { valid: false, message: 'Ajoute au moins une étape.' };
  return { valid: true, message: '' };
}

/** Quantité saisie : « 1,5 » ou « 1.5 » → nombre strictement positif, sinon `null`. */
export function parseQuantity(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (normalized === '') return null;
  const value = Number(normalized);
  return Number.isFinite(value) && value > 0 ? value : null;
}
