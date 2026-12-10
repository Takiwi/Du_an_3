"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { userControllerUserInfo } from "@/generated/user/user/user";
import { authenticationControllerLogout } from "@/generated/auth/authentication/authentication";
import { resolveMediaUrl } from "@/libs/utils/anime-mapper.util";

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
  updateUser: (updated: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function hydrateAuth() {
      try {
        const savedUser = localStorage.getItem("animewaifu_user");
        const savedToken = localStorage.getItem("animewaifu_token");

        if (!savedUser || !savedToken) {
          return;
        }

        const parsedSavedUser = JSON.parse(savedUser) as AuthUser;
        if (active) {
          setUser(parsedSavedUser);
        }

        const pathname =
          typeof window !== "undefined" ? window.location.pathname : "";
        if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
          return;
        }

        // Thử đồng bộ thông tin user thực từ user-service (qua HttpOnly cookie)
        const res = await userControllerUserInfo();
        const profile = (res as any)?.data;
        if (profile && active) {
          const syncedUser: AuthUser = {
            id: profile.id,
            username: profile.username,
            email: profile.email,
            avatarUrl: resolveMediaUrl(profile.avatar, "avatar", "/Marin_Kitagawa.jpg"),
            role: parsedSavedUser?.role === "ADMIN" ? "ADMIN" : "USER",
          };
          setUser(syncedUser);
          localStorage.setItem("animewaifu_user", JSON.stringify(syncedUser));
          localStorage.setItem("animewaifu_token", "cookie-session");
        }
      } catch (err: any) {
        const status = err?.response?.status;
        if (status === 401 && active) {
          setUser(null);
          localStorage.removeItem("animewaifu_user");
          localStorage.removeItem("animewaifu_token");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    hydrateAuth();
    return () => {
      active = false;
    };
  }, []);

  const login = (token: string, userData: AuthUser) => {
    setUser(userData);
    try {
      localStorage.setItem("animewaifu_token", token);
      localStorage.setItem("animewaifu_user", JSON.stringify(userData));
      if (token && !token.startsWith("mock-") && token !== "cookie-session") {
        document.cookie = `accessToken=${token}; path=/; max-age=604800; SameSite=Lax`;
      }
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
      authenticationControllerLogout().catch(() => {});
    } catch {
      // ignore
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
