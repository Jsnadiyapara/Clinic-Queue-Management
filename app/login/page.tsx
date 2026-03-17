"use client";

import type { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getRoleRedirect, setAuth } from "../lib/auth";
import api from "../services/api";
import type { User } from "../types";

type LoginResponse = {
  token: string;
  user: User;
};

type ApiErrorResponse = {
  error?: string;
  message?: string;
};

function normalizeRole(role: string): User["role"] | null {
  switch (role.trim().toLowerCase()) {
    case "admin": return "Admin";
    case "doctor": return "Doctor";
    case "receptionist": return "Receptionist";
    case "patient": return "Patient";
    default: return null;
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post<LoginResponse>("/auth/login", { email, password });
      const { token, user: apiUser } = res.data;
      const normalizedRole = normalizeRole(apiUser.role);
      if (!token || !normalizedRole) throw new Error("Invalid response");
      const user: User = { ...apiUser, role: normalizedRole };
      setAuth(token, user);
      router.push(getRoleRedirect(user.role));
    } catch (err: unknown) {
      const axiosError = err as AxiosError<ApiErrorResponse>;
      setError(axiosError.response?.data?.message ?? "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{ 
        background: "radial-gradient(circle at top right, #f0fdfa, #e2e8f0)",
        fontFamily: "'Inter', sans-serif"
      }}
    >
      <div 
        className="card border-0 shadow-lg overflow-hidden animate-fadeIn" 
        style={{ maxWidth: "450px", width: "100%", borderRadius: "2rem" }}
      >
        <div className="card-body p-4 p-md-5">
          {/* Brand Header */}
          <div className="text-center mb-5">
            <div 
              className="d-inline-flex align-items-center justify-content-center mb-3 shadow-sm"
              style={{ 
                width: "64px", 
                height: "64px", 
                background: "linear-gradient(135deg, #0d9488, #14b8a6)",
                borderRadius: "1.25rem",
                transform: "rotate(-10deg)"
              }}
            >
              <span className="fs-3 fw-black text-white" style={{ transform: "rotate(10deg)" }}>CQ</span>
            </div>
            <h3 className="fw-bold text-dark tracking-tight mb-1">Welcome Back</h3>
            <p className="text-muted small fw-medium">Clinic Queue Management System</p>
          </div>

          {error && (
            <div className="alert alert-light border-start border-danger border-4 text-danger py-2 px-3 small rounded-3 mb-4 shadow-sm" role="alert">
              <i className="bi bi-exclamation-circle me-2"></i> {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="mb-4">
              <label className="form-label fw-bold text-secondary small text-uppercase tracking-wider">Email Address</label>
              <div className="input-group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@clinic.com"
                  required
                  className="form-control form-control-lg border-0 bg-light rounded-4 px-4 fs-6"
                  style={{ boxShadow: "inset 0 2px 4px rgba(0,0,0,0.02)" }}
                />
              </div>
            </div>

            <div className="mb-5">
              <label className="form-label fw-bold text-secondary small text-uppercase tracking-wider">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="form-control form-control-lg border-0 bg-light rounded-4 px-4 fs-6"
                style={{ boxShadow: "inset 0 2px 4px rgba(0,0,0,0.02)" }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-lg w-100 py-3 fw-bold text-white border-0 shadow"
              style={{ 
                background: "linear-gradient(to right, #0d9488, #0f766e)",
                borderRadius: "1rem",
                transition: "all 0.3s ease"
              }}
            >
              {loading ? (
                <div className="d-flex align-items-center justify-content-center">
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Verifying...
                </div>
              ) : (
                "Sign In to Dashboard"
              )}
            </button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-muted small mb-0">Secure Enterprise Login</p>
            <div className="mt-2 h-1 w-25 bg-teal-500 mx-auto rounded-pill" style={{ height: "4px", width: "40px", backgroundColor: "#0d9488" }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
