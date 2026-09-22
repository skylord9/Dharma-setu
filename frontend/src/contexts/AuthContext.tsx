

import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { User } from '../types';
import * as api from '../services/apiService';

interface AuthContextType {
  currentUser: User | null;
  isLoading: boolean;
  userLoading: boolean;
  login: (email: string, pass: string, rememberMe: boolean) => Promise<void>;
  signup: (name: string, email: string, pass: string) => Promise<void>;
  loginWithProvider: (provider: 'google' | 'facebook') => Promise<void>;
  loginWithGoogle: (credential: string, mockData?: { name: string; email: string }) => Promise<void>;
  updateUser: (updates: Partial<Pick<User, 'name' | 'avatarUrl'>>) => Promise<void>;
  deleteAccount: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const saveUserToStorage = (user: User, storage: Storage) => {
  storage.setItem('dharma-setu-user', JSON.stringify(user));
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userLoading, setUserLoading] = useState(true); // For initial load

  useEffect(() => {
    // Check for saved user in localStorage or sessionStorage on initial load
    const validateAndSetUser = async () => {
      try {
        let savedUserString = localStorage.getItem('dharma-setu-user');
        if (!savedUserString) {
          savedUserString = sessionStorage.getItem('dharma-setu-user');
        }

        if (savedUserString) {
          const savedUser = JSON.parse(savedUserString) as User;
          // Re-validate token and get fresh user data
          if (savedUser.token) {
            try {
              const validatedUser = await api.verifyToken(savedUser.token);
              setCurrentUser({ ...validatedUser, token: savedUser.token });
            } catch (err) {
              // Token invalid/expired
              logout();
            }
          } else {
            logout();
          }
        }
      } catch (error) {
        console.error("Failed to parse or validate user from storage:", error);
        // If parsing fails, remove the corrupted item
        localStorage.removeItem('dharma-setu-user');
        sessionStorage.removeItem('dharma-setu-user');
        setCurrentUser(null);
      } finally {
        setUserLoading(false);
      }
    }

    validateAndSetUser();
  }, []);

  const buildUserWithToken = (response: { user: User; token?: string }): User => {
    const token = response.token ?? (response.user as User & { token?: string })?.token;
    if (!token) {
      throw new Error('Authentication failed: no token returned by the server.');
    }
    return { ...response.user, token };
  };

  const login = async (email: string, pass: string, rememberMe: boolean) => {
    setIsLoading(true);
    try {
      const response = await api.loginUser(email, pass);
      const user = buildUserWithToken(response as { user: User; token?: string });
      setCurrentUser(user);

      // Clear both storages before setting to prevent conflicts
      localStorage.removeItem('dharma-setu-user');
      sessionStorage.removeItem('dharma-setu-user');

      if (rememberMe) {
        saveUserToStorage(user, localStorage);
      } else {
        saveUserToStorage(user, sessionStorage);
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (name: string, email: string, pass: string) => {
    setIsLoading(true);
    try {
      const response = await api.registerUser(name, email, pass);
      const user = buildUserWithToken(response as { user: User; token?: string });
      setCurrentUser(user);
      // Signup defaults to "remember me" for a better first-time experience
      saveUserToStorage(user, localStorage);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithProvider = async (provider: 'google' | 'facebook') => {
    setIsLoading(true);
    try {
      const { user } = await api.loginWithProvider(provider);
      setCurrentUser(user);
      // Social login also defaults to "remember me"
      saveUserToStorage(user, localStorage);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (credential: string, mockData?: { name: string; email: string }) => {
    setIsLoading(true);
    try {
      const response = await api.loginWithGoogle(credential, mockData);
      const user = { ...response.user, token: response.token };
      setCurrentUser(user);
      saveUserToStorage(user, localStorage);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (updates: Partial<Pick<User, 'name' | 'avatarUrl'>>) => {
    if (!currentUser?.token) throw new Error("Not authenticated");
    setIsLoading(true);
    try {
      const { user: updatedUser } = await api.updateUserProfile(currentUser.id, updates, currentUser.token);
      const nextUser = { ...updatedUser, token: currentUser.token };
      setCurrentUser(nextUser);

      // Check which storage was used to persist the update
      if (localStorage.getItem('dharma-setu-user')) {
        saveUserToStorage(nextUser, localStorage);
      } else if (sessionStorage.getItem('dharma-setu-user')) {
        saveUserToStorage(nextUser, sessionStorage);
      }

    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAccount = async () => {
    if (!currentUser?.token) throw new Error("Not authenticated");
    setIsLoading(true);
    try {
      await api.deleteUser(currentUser.id, currentUser.token);
      logout(); // Clear session after successful deletion
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    if (currentUser) {
      api.logActivity('login', `User '${currentUser.name}' logged out.`, currentUser);
    }
    setCurrentUser(null);
    localStorage.removeItem('dharma-setu-user');
    sessionStorage.removeItem('dharma-setu-user');
  };

  const value = {
    currentUser,
    isLoading,
    userLoading,
    login,
    signup,
    logout,
    loginWithProvider,
    loginWithGoogle,
    updateUser,
    deleteAccount
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};