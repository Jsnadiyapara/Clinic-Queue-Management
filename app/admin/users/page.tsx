"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { AxiosError } from "axios";
import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";
import Table from "../../../components/Table";
import Loader from "../../../components/Loader";
import Modal from "../../../components/Modal";
import api from "../../services/api";
import { isAuthenticated, getUser } from "../../lib/auth";
import { AdminUser } from "../../types";

const ROLE_OPTIONS = [
  { label: "Doctor", value: "doctor" },
  { label: "Receptionist", value: "receptionist" },
  { label: "Patient", value: "patient" },
] as const;

const ROLE_ORDER = ["admin", "doctor", "receptionist", "patient"] as const;

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  doctor: "Doctor",
  receptionist: "Receptionist",
  patient: "Patient",
};

const ROLE_STYLES: Record<string, string> = {
  admin: "bg-danger text-white",
  doctor: "bg-primary text-white",
  receptionist: "bg-success text-white",
  patient: "bg-warning text-dark",
};

type CreateUserRole = (typeof ROLE_OPTIONS)[number]["value"];

interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: CreateUserRole;
}

interface ApiErrorResponse {
  message?: string;
  error?: string;
}

function normalizeRole(role: string): string {
  return role.trim().toLowerCase();
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateUserPayload>({
    name: "",
    email: "",
    password: "",
    role: "doctor",
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) { router.replace("/login"); return; }
    const user = getUser();
    if (user?.role !== "Admin") { router.replace("/login"); return; }
    fetchUsers();
  }, [router]);

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data);
    } catch {
      setError("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");
    setCreating(true);

    const payload: CreateUserPayload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      role: form.role,
    };

    try {
      await api.post("/admin/users", payload);

      setShowForm(false);
      setForm({ name: "", email: "", password: "", role: "doctor" });
      setToast("User created successfully.");
      setTimeout(() => setToast(""), 2500);
      fetchUsers();
    } catch (err: unknown) {
      const axiosError = err as AxiosError<ApiErrorResponse>;
      const msg =
        axiosError.response?.data?.message ??
        axiosError.response?.data?.error ??
        "Failed to create user.";
      setFormError(msg);
    } finally {
      setCreating(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  const roleCounts = ROLE_ORDER.reduce((acc, roleKey) => {
    acc[roleKey] = users.filter((u) => normalizeRole(u.role) === roleKey).length;
    return acc;
  }, {} as Record<string, number>);

  const columns = [
    {
      key: "name",
      label: "Name",
      render: (row: AdminUser) => (
        <div className="d-flex align-items-center gap-2">
          <div 
            className="bg-primary bg-opacity-10 text-primary fw-bold text-center rounded d-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: "32px", height: "32px", fontSize: "0.85rem" }}
          >
            {row.name.charAt(0).toUpperCase()}
          </div>
          <span className="fw-semibold text-dark">{row.name}</span>
        </div>
      ),
    },
    { key: "email", label: "Email", render: (row: AdminUser) => <span className="text-muted">{row.email}</span> },
    {
      key: "role",
      label: "Role",
      render: (row: AdminUser) => (
        <span className={`badge ${ROLE_STYLES[normalizeRole(row.role)] ?? "bg-secondary"} rounded-pill px-2 py-1`}>
          {ROLE_LABELS[normalizeRole(row.role)] ?? row.role}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (row: AdminUser) => (
        <span className="text-muted small">
          {row.createdAt ? new Date(row.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
        </span>
      ),
    },
  ];

  return (
    <DashboardLayout pageTitle="User Management">
      <div className="animate-fadeIn">
        {/* Stats */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3">
            <DashboardCard title="Total Users" value={users.length} icon="👥" color="sky" />
          </div>
          <div className="col-6 col-lg-3">
            <DashboardCard title="Doctors" value={roleCounts.doctor ?? 0} icon="🩺" color="blue" />
          </div>
          <div className="col-6 col-lg-3">
            <DashboardCard title="Receptionists" value={roleCounts.receptionist ?? 0} icon="🗓️" color="green" />
          </div>
          <div className="col-6 col-lg-3">
            <DashboardCard title="Patients" value={roleCounts.patient ?? 0} icon="🏥" color="amber" />
          </div>
        </div>

        {/* Header */}
        <div className="d-flex flex-column flex-sm-row gap-3 align-items-sm-center justify-content-between mb-4">
          <div className="position-relative flex-grow-1" style={{ maxWidth: "300px" }}>
            <span className="position-absolute top-50 translate-middle-y ms-3 text-muted">🔍</span>
            <input
              type="text"
              placeholder="Search users…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control rounded-pill ps-5 shadow-sm border text-sm"
              style={{ fontSize: "0.875rem" }}
            />
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="btn btn-primary d-flex align-items-center gap-2 px-4 shadow rounded-pill fw-bold"
          >
            ➕ Add User
          </button>
        </div>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        {toast && (
          <div className="toast align-items-center text-white bg-success border-0 show position-fixed top-0 end-0 m-3" style={{ zIndex: 1060 }} role="alert">
            <div className="d-flex">
              <div className="toast-body fw-bold">
                ✅ {toast}
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <Loader variant="skeleton" rows={6} text="Loading users…" />
        ) : (
          <div className="card medical-card border-0 shadow-sm rounded-4">
            <Table columns={columns} data={filteredUsers} emptyMessage="No users found" pageSize={8} />
          </div>
        )}

        {/* Create User Modal */}
        <Modal
          isOpen={showForm}
          onClose={() => { setShowForm(false); setFormError(""); }}
          title="Create New User"
          maxWidth="sm"
        >
          <form onSubmit={handleCreateUser}>
            {formError && (
              <div className="alert alert-danger py-2 small" role="alert">{formError}</div>
            )}
            <div className="mb-3">
              <label className="form-label fw-semibold text-dark mb-1">Full Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
                placeholder="John Doe"
                className="form-control shadow-sm"
              />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold text-dark mb-1">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required
                placeholder="john@clinic.com"
                className="form-control shadow-sm"
              />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold text-dark mb-1">Password *</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required
                placeholder="Min 6 characters"
                minLength={6}
                className="form-control shadow-sm"
              />
            </div>
            <div className="mb-4">
              <label className="form-label fw-semibold text-dark mb-1">Role *</label>
              <select
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as CreateUserRole }))}
                className="form-select shadow-sm"
              >
                {ROLE_OPTIONS.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="d-flex gap-2">
              <button
                type="button"
                onClick={() => { setShowForm(false); setFormError(""); }}
                className="btn btn-light border py-2 fw-semibold w-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="btn btn-primary shadow py-2 fw-bold w-50"
              >
                {creating ? (
                  <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Creating…</>
                ) : (
                  "Create User"
                )}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
