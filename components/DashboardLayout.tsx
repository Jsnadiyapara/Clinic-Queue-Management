"use client";

import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

interface DashboardLayoutProps {
  children: React.ReactNode;
  pageTitle?: string;
}

export default function DashboardLayout({
  children,
  pageTitle,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar on route change / resize
  useEffect(() => {
    const close = () => {
      if (window.innerWidth < 992) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("resize", close);
    // Initial check
    if (window.innerWidth >= 992) {
      setSidebarOpen(true);
    }
    return () => window.removeEventListener("resize", close);
  }, []);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main area shifts right on desktop via CSS */}
      <div className={`main-content ${sidebarOpen ? "expanded" : ""}`}>
        <Navbar
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          pageTitle={pageTitle}
        />
        <main className="flex-grow-1 p-3 p-md-4">
          <div className="container-fluid">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
