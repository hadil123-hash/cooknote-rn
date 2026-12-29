import { validateEmail, validatePassword, validateRecipeForm } from '../validators';

describe('validators', () => {
  it('valide une adresse e-mail', () => expect(validateEmail('lea@example.com').valid).toBe(true));
  it('refuse un mot de passe trop court', () => expect(validatePassword('abc').valid).toBe(false));
  it('exige au moins un ingrédient et une étape', () =>
    expect(validateRecipeForm('Pâtes', 0, 0).valid).toBe(false));
});
