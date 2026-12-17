"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@/lib/auth";

type AuthContextType = {
  user: User | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Import the Firebase SDK only on the client. A static import would pull
    // firebase/firestore into the SSR bundle (this provider wraps every page),
    // and its protobufjs codegen throws "EvalError: Code generation from
    // strings disallowed" on Cloudflare Workers.
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    import("@/lib/auth").then(({ onAuthChange }) => {
      if (cancelled) return;
      unsubscribe = onAuthChange((user) => {
        setUser(user);
        setLoading(false);
      });
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
