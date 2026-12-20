import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types";
import api from "../services/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("pulseops_token")
  );

  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem("pulseops_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = async (
    email: string,
    password: string
  ) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { token, user } = response.data;

    localStorage.setItem("pulseops_token", token);
    localStorage.setItem(
      "pulseops_user",
      JSON.stringify(user)
    );

    setToken(token);
    setUser(user);
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ) => {
    await api.post("/auth/register", {
      name,
      email,
      password,
    });
  };

  const logout = () => {
    localStorage.removeItem("pulseops_token");
    localStorage.removeItem("pulseops_user");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("AuthProvider is missing");
  }

  return context;
}