import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

const DEMO_USER_KEY = 'phoenix-billing-demo-user';

// Demo user ID (a valid UUID for database compatibility)
const DEMO_USER_ID = '00000000-0000-0000-0000-000000000001';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  loggedIn: boolean;
}

interface AuthContextType {
  user: DemoUser | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing demo session on mount
    const storedUser = localStorage.getItem(DEMO_USER_KEY);
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser) as DemoUser;
        if (parsedUser.loggedIn) {
          setUser({
            ...parsedUser,
            id: DEMO_USER_ID,
          });
        }
      } catch {
        localStorage.removeItem(DEMO_USER_KEY);
      }
    }
    setLoading(false);
  }, []);

  async function signIn(email: string, _password: string) {
    // Demo mode: accept any credentials
    const demoUser: DemoUser = {
      id: DEMO_USER_ID,
      name: 'Demo User',
      email: email,
      loggedIn: true,
    };
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    return { error: null };
  }

  async function signUp(email: string, _password: string, fullName?: string) {
    // Demo mode: accept any data
    const demoUser: DemoUser = {
      id: DEMO_USER_ID,
      name: fullName || 'Demo User',
      email: email,
      loggedIn: true,
    };
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    return { error: null };
  }

  async function signOut() {
    localStorage.removeItem(DEMO_USER_KEY);
    setUser(null);
  }

  async function resetPassword(_email: string) {
    // Demo mode: just return success
    return { error: null };
  }

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
