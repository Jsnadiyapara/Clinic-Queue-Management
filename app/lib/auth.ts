"use client";

import { User } from "../types";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  const u = localStorage.getItem("user");
  if (!u) return null;
  try {
    return JSON.parse(u) as User;
  } catch {
    return null;
  }
}

export function setAuth(token: string, user: User) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  localStorage.setItem("role", user.role);
}

export function clearAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");
}

export function getRoleRedirect(role: string): string {
  switch (role.trim().toLowerCase()) {
    case "admin":
      return "/admin/users";
    case "doctor":
      return "/doctor/queue";
    case "receptionist":
      return "/receptionist/queue";
    case "patient":
      return "/patient/appointments";
    default:
      return "/login";
  }
}

export function isAuthenticated(): boolean {
  return !!getToken();
}
