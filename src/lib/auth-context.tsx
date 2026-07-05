import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase, Profile, subscribeToTable } from './supabase';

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
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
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

  // Reactively fetch and subscribe to user profiles table updates
  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }

    const loadProfile = () => {
      supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .then(({ data }) => {
          if (data && data.length > 0) {
            setProfile(data[0]);
          } else {
            // Default profile creation if none found
            const defaultProfile: Profile = {
              id: 'prof_1',
              user_id: user.id,
              full_name: user.name || 'Demo User',
              avatar_url: null,
              company_name: 'Phoenix Billing Inc',
              role: 'owner',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };
            supabase
              .from('profiles')
              .insert(defaultProfile)
              .then(() => {
                setProfile(defaultProfile);
              });
          }
        });
    };

    loadProfile();

    const unsubscribe = subscribeToTable((tableName) => {
      if (tableName === 'profiles') {
        loadProfile();
      }
    });

    return () => {
      unsubscribe();
    };
  }, [user]);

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
    setProfile(null);
  }

  async function resetPassword(_email: string) {
    // Demo mode: just return success
    return { error: null };
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signOut, resetPassword }}>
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
