"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearAuth, getUser } from "@/app/lib/auth";
import { User } from "@/app/types";
import { useState, useEffect } from "react";

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const roleMenus: Record<string, NavItem[]> = {
  Admin: [
    { label: "Dashboard", href: "/dashboard", icon: "📊" },
    { label: "Users", href: "/admin/users", icon: "👥" },
    { label: "Clinic Info", href: "/admin/clinic", icon: "🏥" },
  ],
  Doctor: [
    { label: "Dashboard", href: "/dashboard", icon: "📊" },
    { label: "Today's Queue", href: "/doctor/queue", icon: "📋" },
    { label: "Add Prescription", href: "/doctor/prescription", icon: "💊" },
    { label: "Add Report", href: "/doctor/report", icon: "📄" },
  ],
  Receptionist: [
    { label: "Dashboard", href: "/dashboard", icon: "📊" },
    { label: "Daily Queue", href: "/receptionist/queue", icon: "🗓️" },
  ],
  Patient: [
    { label: "Dashboard", href: "/dashboard", icon: "📊" },
    { label: "Book Appointment", href: "/patient/book", icon: "➕" },
    { label: "My Appointments", href: "/patient/appointments", icon: "📅" },
    { label: "My Prescriptions", href: "/patient/prescriptions", icon: "💊" },
    { label: "My Reports", href: "/patient/reports", icon: "📄" },
  ],
};

const roleColors: Record<string, string> = {
  Admin: "bg-dark text-white",
  Doctor: "bg-light text-dark",
  Receptionist: "bg-light text-dark",
  Patient: "bg-light text-dark",
};

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {

  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setUser(getUser());
  }, []);

  const handleLogout = () => {
    clearAuth();
    router.push("/login");
  };

  const menuItems = user ? roleMenus[user.role] ?? [] : [];

  /* Prevent hydration mismatch */
  if (!mounted) return null;

  return (
    <>
      <div
        className={`sidebar-overlay d-lg-none ${isOpen ? "d-block" : "d-none"}`}
        onClick={onClose}
      />

      <aside
        className={`sidebar shadow d-flex flex-column ${isOpen ? "open" : ""}`}
        style={{ background: "var(--bs-light)" }}
      >

        {/* Logo */}
        <div className="d-flex align-items-center gap-3 px-4 py-3 border-bottom">
          <div
            className="bg-dark text-white rounded d-flex align-items-center justify-content-center"
            style={{ width: "32px", height: "32px" }}
          >
            <span className="fw-bold">C</span>
          </div>

          <div>
            <h6 className="mb-0 fw-bold">CQM Platform</h6>
            <small
              className="text-muted"
              style={{ fontSize: "10px", letterSpacing: "1px" }}
            >
              CLINIC SYSTEM
            </small>
          </div>
        </div>

        {/* User Info */}
        {user && (
          <div className="px-3 py-4">
            <div className="card shadow-sm border-0">
              <div className="card-body p-2 d-flex align-items-center gap-3">
                <div
                  className={`rounded p-1 d-flex align-items-center justify-content-center text-center fw-bold border ${
                    roleColors[user.role] || "bg-light text-dark"
                  }`}
                  style={{ width: "32px", height: "32px" }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>

                <div className="text-truncate">
                  <h6
                    className="mb-0 fw-semibold text-truncate"
                    style={{ fontSize: "13px" }}
                  >
                    {user.name}
                  </h6>

                  <small
                    className="text-muted d-block text-truncate"
                    style={{ fontSize: "11px" }}
                  >
                    {user.clinicName}
                  </small>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex-grow-1 overflow-auto px-3">
          <ul className="nav flex-column gap-1">
            {menuItems.map((item) => {
              const active = pathname === item.href;

              return (
                <li className="nav-item" key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => {
                      if (window.innerWidth < 992) onClose();
                    }}
                    className={`nav-link rounded px-3 py-2 d-flex align-items-center gap-2 ${
                      active
                        ? "active bg-primary text-white shadow-sm"
                        : "text-dark"
                    }`}
                    style={{
                      fontSize: "14px",
                      fontWeight: "500",
                      transition: "0.2s",
                    }}
                  >
                    <span
                      className={active ? "text-light" : "text-secondary"}
                    >
                      {item.icon}
                    </span>

                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Footer */}
        <div className="p-3 border-top mt-auto">
          <button
            onClick={handleLogout}
            className="btn btn-light w-100 text-start text-dark fw-bold d-flex align-items-center gap-2"
          >
            <span>🚪</span> Sign Out
          </button>
        </div>

      </aside>
    </>
  );
}