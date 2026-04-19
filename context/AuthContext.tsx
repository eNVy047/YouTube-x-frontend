"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { fetchCurrentUser, type ApiUser } from "../lib/youtube-api";
import { authApi } from "../lib/auth-api";

interface AuthContextType {
  user: ApiUser | null;
  loading: boolean;
  login: (userData: ApiUser, accessToken?: string) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const currentUser = await fetchCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        localStorage.setItem("user", JSON.stringify(currentUser));
      } else {
        // If backend says no user, clear local storage
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        setUser(null);
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
      // Don't clear local storage on network error, keep current state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 1. Try to restore from localStorage immediately for fast UI
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem("user");
      }
    }

    // 2. Validate with backend
    refreshUser();
  }, []);

  const login = (userData: ApiUser, accessToken?: string) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    if (accessToken) {
      localStorage.setItem("accessToken", accessToken);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setUser(null);
      localStorage.removeItem("user");
      localStorage.removeItem("accessToken");
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
