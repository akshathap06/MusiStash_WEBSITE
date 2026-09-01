
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabaseService } from '@/services/supabaseService';
import type { Database } from '@/lib/supabase';

type User = Database['public']['Tables']['users']['Row'];

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: 'artist' | 'listener' | 'developer') => Promise<void>;
  logout: () => void;
  loginWithGoogle: (googleUser: any, accessToken: string) => Promise<void>;
  getAuthHeaders: () => Record<string, string>;
}

const ADMIN_EMAILS = [
  'akshathapliyal27@gmail.com',
  'akshathapliyal06@gmail.com',
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check for saved user in localStorage (for backward compatibility)
    const savedUser = localStorage.getItem('musistash_user');
    
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        
        // Validate that the user has a proper UUID
        if (userData.id && typeof userData.id === 'string' && userData.id.length > 20) {
          // This looks like a proper UUID, use it
        setUser(userData);
        } else {
          // Invalid user ID format, clear it and force re-authentication
          console.warn('Invalid user ID format found, clearing authentication');
          localStorage.removeItem('musistash_user');
          setUser(null);
        }
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('musistash_user');
      }
    }
    
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    
    try {
      // Check if this is a Google OAuth login (password will be 'google_auth_token')
      if (password === 'google_auth_token') {
        // For Google OAuth, the user data is already stored in localStorage
        // by the GoogleSignIn component, just retrieve it
        const savedUser = localStorage.getItem('musistash_user');
        if (savedUser) {
          const userData = JSON.parse(savedUser);
          
          // Validate UUID format
          if (userData.id && typeof userData.id === 'string' && userData.id.length > 20) {
          setUser(userData);
          return;
          } else {
            throw new Error('Invalid user ID format');
          }
        } else {
          throw new Error('Google authentication data not found');
        }
      }
      
      // Check for admin account first
      if (ADMIN_EMAILS.includes(email) && password === 'admin123') {
        let adminUser = await supabaseService.getUserByEmail(email);
        if (!adminUser) {
          adminUser = {
            id: crypto.randomUUID(),
            name: 'Admin',
            email,
            role: 'admin',
            avatar: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          } as any;
        }
        setUser(adminUser);
        localStorage.setItem('musistash_user', JSON.stringify(adminUser));
        return;
      }
      
      // Check for demo accounts
      if (email === 'demo@musistash.com' && password === 'demo123') {
        let demoUser = await supabaseService.getUserByEmail(email);
        if (!demoUser) {
          // Create demo user if it doesn't exist
          demoUser = await supabaseService.createUser({
            name: 'Demo User',
            email: email,
            role: 'listener'
          });
        }
        if (demoUser) {
          setUser(demoUser);
          localStorage.setItem('musistash_user', JSON.stringify(demoUser));
          return;
        }
      }
      
      // Try to find existing user
      let existingUser = null;
      try {
        existingUser = await supabaseService.getUserByEmail(email);
      } catch (e) {
        console.warn('Supabase getUserByEmail failed:', e);
      }
      
      if (existingUser) {
        setUser(existingUser);
        localStorage.setItem('musistash_user', JSON.stringify(existingUser));
        return;
      }
      
      // Create new user
      let newUser = null;
      try {
        newUser = await supabaseService.createUser({
          name: 'User',
          email: email,
          role: 'listener'
        });
      } catch (e) {
        console.warn('Supabase createUser failed:', e);
      }
      
      if (newUser) {
        setUser(newUser);
        localStorage.setItem('musistash_user', JSON.stringify(newUser));
      } else {
        throw new Error('Invalid email or password. If you signed up with Google, please use Google Sign-In.');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, role: 'artist' | 'listener' | 'developer' | 'admin') => {
    setIsLoading(true);
    
    try {
      // Check if user already exists
      const existingUser = await supabaseService.getUserByEmail(email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }
      
      // Create new user
      const newUser = await supabaseService.createUser({
        name,
        email,
        role
      });
      
      if (newUser) {
        setUser(newUser);
        localStorage.setItem('musistash_user', JSON.stringify(newUser));
      } else {
        throw new Error('Failed to create user');
      }
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('musistash_user');
    localStorage.removeItem('access_token');
  };

  const loginWithGoogle = async (googleUser: any, accessToken: string) => {
    setIsLoading(true);
    try {
      console.log('🔍 Attempting Google login with user:', googleUser);
      
      let user = null;
      
      // Try to get or create user from Supabase
      try {
        user = await supabaseService.getUserByEmail(googleUser.email);
        
        if (!user) {
          user = await supabaseService.createUser({
            name: googleUser.name || 'Google User',
            email: googleUser.email,
            avatar: googleUser.picture || null,
            role: ADMIN_EMAILS.includes(googleUser.email) ? 'admin' : 'listener'
          });
        }
      } catch (supabaseError) {
        console.warn('🔍 Supabase user lookup/create failed, using local fallback:', supabaseError);
      }
      
      // Fallback: create a local user object if Supabase is unreachable
      if (!user) {
        console.log('🔍 Creating local fallback user for:', googleUser.email);
        user = {
          id: crypto.randomUUID(),
          name: googleUser.name || 'Google User',
          email: googleUser.email,
          avatar: googleUser.picture || null,
          role: ADMIN_EMAILS.includes(googleUser.email) ? 'admin' : 'listener',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
      }
      
      const userWithToken = {
        ...user,
        accessToken
      };
      
      setUser(userWithToken);
      localStorage.setItem('musistash_user', JSON.stringify(userWithToken));
      localStorage.setItem('musistash_token', accessToken);
      
      console.log('🔍 User logged in successfully:', userWithToken);
      
    } catch (error) {
      console.error('🔍 Google login error:', error);
      setUser(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('access_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        loginWithGoogle,
        getAuthHeaders
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};
