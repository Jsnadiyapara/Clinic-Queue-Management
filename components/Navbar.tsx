"use client";

import { useEffect, useState } from "react";
import { getUser } from "../app/lib/auth";
import { User } from "../app/types";

interface NavbarProps {
  onToggleSidebar: () => void;
  pageTitle?: string;
}

export default function Navbar({ onToggleSidebar, pageTitle }: NavbarProps) {
  const [user] = useState<User | null>(() => getUser());
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(
        now.toLocaleDateString("en-IN", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      );
    };
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top shadow-sm py-2 px-3 px-md-4">
      <div className="container-fluid p-0">
        <div className="d-flex align-items-center gap-3">
          <button
            className="btn btn-light d-lg-none"
            type="button"
            onClick={onToggleSidebar}
          >
             <span className="navbar-toggler-icon" style={{ width: "1.2rem", height: "1.2rem" }}></span>
          </button>
          <div className="d-flex flex-column">
            <span className="navbar-brand mb-0 h1 fs-5 fw-bold">{pageTitle ?? "Dashboard"}</span>
            <small className="text-muted d-none d-sm-block" style={{ fontSize: "11px", fontWeight: 500 }}>
              {time}
            </small>
          </div>
        </div>

        {user && (
          <div className="ms-auto d-flex align-items-center gap-3">
            <div className="d-none d-md-flex align-items-center gap-2 px-2 py-1 bg-light border rounded">
              <span className="spinner-grow spinner-grow-sm text-success" role="status" style={{ width: "8px", height: "8px" }} />
              <span className="small fw-semibold">{user.clinicName}</span>
            </div>
            <span className="badge bg-secondary d-none d-sm-inline-block text-uppercase">
              {user.role}
            </span>
            <div className="rounded bg-dark text-white d-flex align-items-center justify-content-center shadow-sm" style={{ width: "32px", height: "32px" }}>
              <span className="fw-bold fs-6">{user.name.charAt(0).toUpperCase()}</span>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
