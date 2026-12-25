import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { RequestStatus, StoredAccount, User } from '@/types';
import { mmkvStateStorage } from './storage';
import { createPasswordHash, verifyPassword } from '@/utils/hashPassword';
import { validateEmail, validatePassword } from '@/utils/validators';

interface AuthResult {
  ok: boolean;
  message?: string;
}
interface AuthState {
  accounts: StoredAccount[];
  activeUser: User | null;
  status: RequestStatus;
  errorMessage: string | null;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  logout: () => void;
  clearError: () => void;
  /** Retire le compte et ferme la session (les données sont purgées par accountActions). */
  removeAccount: (userId: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accounts: [],
      activeUser: null,
      status: 'idle',
      errorMessage: null,
      register: async (name, email, password) => {
        set({ status: 'loading', errorMessage: null });
        await Promise.resolve();
        const normalizedEmail = email.trim().toLowerCase();
        if (name.trim().length < 2) {
          const message = 'Le nom doit contenir au moins 2 caractères.';
          set({ status: 'error', errorMessage: message });
          return { ok: false, message };
        }
        if (!validateEmail(normalizedEmail).valid) {
          const message = 'Adresse e-mail invalide.';
          set({ status: 'error', errorMessage: message });
          return { ok: false, message };
        }
        const passwordResult = validatePassword(password);
        if (!passwordResult.valid) {
          set({ status: 'error', errorMessage: passwordResult.message });
          return { ok: false, message: passwordResult.message };
        }
        if (get().accounts.some((account) => account.email === normalizedEmail)) {
          const message = 'Cette adresse e-mail est déjà utilisée.';
          set({ status: 'error', errorMessage: message });
          return { ok: false, message };
        }
        const credentials = createPasswordHash(password);
        const user: StoredAccount = {
          id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: name.trim(),
          email: normalizedEmail,
          createdAt: new Date().toISOString(),
          passwordSalt: credentials.salt,
          passwordHash: credentials.hash,
        };
        const publicUser: User = {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        };
        set((state) => ({
          accounts: [...state.accounts, user],
          activeUser: publicUser,
          status: 'success',
        }));
        return { ok: true };
      },
      login: async (email, password) => {
        set({ status: 'loading', errorMessage: null });
        await Promise.resolve();
        const normalizedEmail = email.trim().toLowerCase();
        const account = get().accounts.find((item) => item.email === normalizedEmail);
        if (
          account === undefined ||
          !verifyPassword(password, account.passwordSalt, account.passwordHash)
        ) {
          const message = 'Identifiants incorrects.';
          set({ status: 'error', errorMessage: message });
          return { ok: false, message };
        }
        const activeUser: User = {
          id: account.id,
          name: account.name,
          email: account.email,
          createdAt: account.createdAt,
        };
        set({ activeUser, status: 'success', errorMessage: null });
        return { ok: true };
      },
      logout: () => set({ activeUser: null, status: 'idle', errorMessage: null }),
      clearError: () => set({ errorMessage: null }),
      removeAccount: (userId) =>
        set((state) => ({
          accounts: state.accounts.filter((account) => account.id !== userId),
          activeUser: state.activeUser?.id === userId ? null : state.activeUser,
        })),
    }),
    {
      name: 'cooknote-auth',
      storage: createJSONStorage(() => mmkvStateStorage),
      partialize: (state) => ({ accounts: state.accounts, activeUser: state.activeUser }),
      version: 1,
    },
  ),
);
