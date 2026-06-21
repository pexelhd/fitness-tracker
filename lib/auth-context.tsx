import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Alert } from 'react-native';
import { authApi, hasSession, ApiError } from '@/lib/api';

type User = {
  name: string;
  email: string;
  isPremium: boolean;
  createdAt?: string;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const loggedIn = await hasSession();
        if (loggedIn) {
          const current = await authApi.getCurrentUser();
          setUser({ name: current.name, email: current.email, isPremium: current.isPremium, createdAt: current.createdAt });
        }
      } catch {
        // stored token was invalid/expired and refresh failed — treat as logged out
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = async (email: string, password: string, _remember: boolean) => {
    try {
      const loggedInUser = await authApi.login(email, password);
      setUser({ name: loggedInUser.name, email: loggedInUser.email, isPremium: loggedInUser.isPremium, createdAt: loggedInUser.createdAt });
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
      Alert.alert('Login failed', message);
      throw err;
    }
  };

  const signup = async (name: string, email: string, password: string) => {
    try {
      const newUser = await authApi.signup(email, password, name);
      setUser({ name: newUser.name, email: newUser.email, isPremium: newUser.isPremium, createdAt: newUser.createdAt });
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
      Alert.alert('Sign up failed', message);
      throw err;
    }
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
