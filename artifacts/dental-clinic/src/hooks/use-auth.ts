import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Role = 'Administrator' | 'Doctor';

interface AuthState {
  name: string | null;
  role: Role | null;
  login: (name: string, role: Role) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      name: null,
      role: null,
      login: (name, role) => set({ name, role }),
      logout: () => set({ name: null, role: null }),
    }),
    {
      name: 'dental-auth-storage',
    }
  )
);
