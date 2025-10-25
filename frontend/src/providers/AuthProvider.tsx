'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useStacks } from './StacksProvider';
import axios from 'axios';

interface User {
  address: string;
  publicKey: string;
  did?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { userData, isSignedIn, signMessage } = useStacks();

  const isAuthenticated = !!user && !!token;

  useEffect(() => {
    // Check for stored token on mount
    const storedToken = localStorage.getItem('verifychain_token');
    const storedUser = localStorage.getItem('verifychain_user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      
      // Verify token is still valid
      verifyToken(storedToken).catch(() => {
        // Token invalid, clear storage
        localStorage.removeItem('verifychain_token');
        localStorage.removeItem('verifychain_user');
        setToken(null);
        setUser(null);
      });
    }
    
    setIsLoading(false);
  }, []);

  useEffect(() => {
    // Auto-login when Stacks wallet connects
    if (isSignedIn && userData && !isAuthenticated && !isLoading) {
      login().catch(console.error);
    }
  }, [isSignedIn, userData, isAuthenticated, isLoading]);

  const verifyToken = async (tokenToVerify: string) => {
    const response = await axios.get(`${API_URL}/api/auth/verify`, {
      headers: { Authorization: `Bearer ${tokenToVerify}` }
    });
    return response.data;
  };

  const login = async () => {
    if (!userData || !isSignedIn) {
      throw new Error('Stacks wallet not connected');
    }

    setIsLoading(true);

    try {
      // Get challenge message
      const challengeResponse = await axios.get(
        `${API_URL}/api/auth/challenge/${userData.profile.stxAddress.testnet}`
      );
      const { message } = challengeResponse.data;

      // Sign message with Stacks wallet
      const signature = await signMessage(message);

      // Authenticate with backend
      const loginResponse = await axios.post(`${API_URL}/api/auth/login`, {
        message,
        signature,
        publicKey: userData.appPrivateKey // This would be the actual public key
      });

      const { token: newToken, user: newUser } = loginResponse.data;

      // Store authentication data
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('verifychain_token', newToken);
      localStorage.setItem('verifychain_user', JSON.stringify(newUser));

      // Set default axios header
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('verifychain_token');
    localStorage.removeItem('verifychain_user');
    delete axios.defaults.headers.common['Authorization'];
  };

  const refreshToken = async () => {
    if (!token) {
      throw new Error('No token to refresh');
    }

    try {
      const response = await axios.post(`${API_URL}/api/auth/refresh`, {
        token
      });

      const { token: newToken, user: newUser } = response.data;

      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('verifychain_token', newToken);
      localStorage.setItem('verifychain_user', JSON.stringify(newUser));

      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    } catch (error) {
      console.error('Token refresh failed:', error);
      logout();
      throw error;
    }
  };

  // Set up axios interceptor for token refresh
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      const interceptor = axios.interceptors.response.use(
        (response) => response,
        async (error) => {
          if (error.response?.status === 401 && token) {
            try {
              await refreshToken();
              // Retry the original request
              return axios.request(error.config);
            } catch (refreshError) {
              logout();
              return Promise.reject(refreshError);
            }
          }
          return Promise.reject(error);
        }
      );

      return () => {
        axios.interceptors.response.eject(interceptor);
      };
    }
  }, [token]);

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    logout,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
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