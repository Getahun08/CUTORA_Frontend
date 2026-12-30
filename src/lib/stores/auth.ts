import { create } from "zustand";
import { PlatformRole, ShopRole, type User } from "@/lib/api/types";
import { authApi, meApi } from "@/lib/api/endpoints";

/**
 * Where a signed-in user belongs.
 *
 * allauth's own user object is minimal ({id, display, email}) and says nothing
 * about roles, so the real profile comes from GET /me/, which carries
 * platform_role and the user's shop memberships.
 */
export function homePathFor(user: User | null): string {
  if (!user) return "/";

  if (user.platform_role === PlatformRole.SUPER_ADMIN) return "/platform";

  const staff = user.memberships?.find(
    (m) => m.role === ShopRole.SHOP_ADMIN || m.role === ShopRole.BARBER,
  );
  if (staff) return `/staff/${staff.shop_id}`;

  return "/account";
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  checkSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  homePath: () => string;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  checkSession: async () => {
    try {
      const session = await authApi.getSession();
      if (!session.meta?.is_authenticated) {
        set({ user: null, isAuthenticated: false, isLoading: false });
        return;
      }
      // Authenticated: pull the full profile, which allauth does not provide.
      const user = await meApi.getProfile();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    if (!res.meta?.is_authenticated) {
      // e.g. email verification still pending under a "mandatory" policy.
      const pending = res.data?.flows?.find((f) => f.is_pending);
      throw new Error(
        pending ? `Additional step required: ${pending.id}` : "Login failed",
      );
    }
    const user = await meApi.getProfile();
    set({ user, isAuthenticated: true, isLoading: false });
    return user;
  },

  logout: async () => {
    try {
      await authApi.logout();
    } finally {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  setUser: (user: User) => set({ user, isAuthenticated: true, isLoading: false }),

  homePath: () => homePathFor(get().user),
}));
