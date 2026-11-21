"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
  role: "USER" | "ADMIN";
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
  toggleDemoAuth: () => void;
  updateUser: (updated: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USER: AuthUser = {
  id: "u-luffy-2026",
  username: "Luffy2026",
  email: "luffy@animewaifu.vn",
  avatarUrl: "/Marin_Kitagawa.jpg",
  role: "USER",
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check saved session in localStorage
    try {
      const savedUser = localStorage.getItem("animewaifu_user");
      const savedToken = localStorage.getItem("animewaifu_token");
      if (savedUser && savedToken) {
        setUser(JSON.parse(savedUser));
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = (token: string, userData: AuthUser) => {
    setUser(userData);
    try {
      localStorage.setItem("animewaifu_token", token);
      localStorage.setItem("animewaifu_user", JSON.stringify(userData));
      document.cookie = `accessToken=${token}; path=/; max-age=604800; SameSite=Lax`;
    } catch {
      // ignore
    }
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem("animewaifu_token");
      localStorage.removeItem("animewaifu_user");
      document.cookie = "accessToken=; path=/; max-age=0";
    } catch {
      // ignore
    }
  };

  const toggleDemoAuth = () => {
    if (user) {
      logout();
    } else {
      login("mock-jwt-token-anime-waifu-2026", DEMO_USER);
    }
  };

  const updateUser = (updated: Partial<AuthUser>) => {
    setUser((prev) => {
      if (!prev) return null;
      const next = { ...prev, ...updated };
      try {
        localStorage.setItem("animewaifu_user", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        toggleDemoAuth,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
