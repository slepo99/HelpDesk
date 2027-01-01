import { create } from "zustand";
import type { IUser } from "./types";
import { devtools } from "zustand/middleware";
type AuthState = {
  user: IUser | null;
  isReady: boolean;
};

type AuthActions = {
  setUser: (user: IUser | null) => void;
  setIsReady: (isReady: boolean) => void;
  logout: () => void;
};

const initialState: AuthState = {
  user: null,
  isReady: false,
};
export const useAuthStore = create<AuthState & AuthActions>()(
  devtools((set) => ({
    ...initialState,

    setUser: (user) => set({ user }, false, 'auth/setUser'),
    setIsReady: (isReady) => set({ isReady }, false, 'auth/setIsReady'),
    logout: () => set({ user: null }, false, 'auth/logout'),
  })),
);
