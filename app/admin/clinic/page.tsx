"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DashboardLayout from "../../../components/DashboardLayout";
import Loader from "../../../components/Loader";
import { getUser, isAuthenticated } from "../../lib/auth";
import api from "../../services/api";
import { Clinic } from "../../types";

export default function AdminClinicPage() {
  const router = useRouter();
  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) { router.replace("/login"); return; }
    const user = getUser();
    if (user?.role !== "Admin") { router.replace("/login"); return; }
    fetchClinic();
  }, [router]);

  const fetchClinic = async () => {
    try {
      const res = await api.get("/admin/clinic");
      setClinic(res.data);
    } catch {
      setError("Failed to load clinic information.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <DashboardLayout pageTitle="Clinic Info"><Loader text="Loading clinic info…" /></DashboardLayout>;

  return (
    <DashboardLayout pageTitle="Clinic Info">
      <div className="container-fluid min-vh-100 py-5" style={{ backgroundColor: "#0a0a0c", color: "#fff" }}>
        <div className="container" style={{ maxWidth: "900px" }}>
          <div className="animate-fadeIn">
            {error ? (
              <div className="alert border-0 shadow-lg text-center p-4 rounded-4" 
                   style={{ background: "rgba(220, 38, 38, 0.1)", color: "#f87171", border: "1px solid rgba(220, 38, 38, 0.2) !important" }}>
                <span className="fw-bold">⚠️ {error}</span>
              </div>
            ) : clinic ? (
              <div className="overflow-hidden position-relative" 
                   style={{ 
                     background: "rgba(255, 255, 255, 0.03)", 
                     backdropFilter: "blur(12px)", 
                     borderRadius: "40px",
                     border: "1px solid rgba(255, 255, 255, 0.08)",
                     boxShadow: "0 20px 50px rgba(0,0,0,0.5)"
                   }}>
                
                {/* Visual Glows */}
                <div className="position-absolute top-0 end-0 p-5 opacity-25" 
                     style={{ width: "200px", height: "200px", background: "radial-gradient(circle, #8b5cf6 0%, transparent 70%)", zIndex: 0 }}></div>

                {/* Hero Header */}
                <div className="p-5 d-flex flex-column align-items-center text-center border-bottom border-secondary border-opacity-10 position-relative" style={{ zIndex: 1 }}>
                  <div 
                    className="d-flex align-items-center justify-content-center mb-4"
                    style={{ 
                      width: "90px", 
                      height: "90px", 
                      background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
                      borderRadius: "24px", 
                      fontSize: "2.5rem",
                      boxShadow: "0 0 30px rgba(139, 92, 246, 0.3)"
                    }}
                  >
                    🏥
                  </div>
                  <h2 className="display-6 fw-black mb-2 tracking-tight" 
                      style={{ background: "linear-gradient(to right, #fff, #94a3b8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                    {clinic.name}
                  </h2>
                  <span className="badge px-4 py-2 rounded-pill shadow-sm" 
                        style={{ background: "rgba(6, 182, 212, 0.1)", color: "#06b6d4", border: "1px solid rgba(6, 182, 212, 0.2)" }}>
                    SYSTEM CODE: {clinic.code}
                  </span>
                </div>

                {/* Details Grid */}
                <div className="card-body p-4 p-md-5 position-relative" style={{ zIndex: 1 }}>
                  <div className="row g-4">
                    <InfoBox label="Registry ID" value={clinic.id} icon="🆔" />
                    <InfoBox label="Official Name" value={clinic.name} icon="🏥" />
                    <InfoBox label="Access Code" value={clinic.code} icon="🔑" />
                    <InfoBox label="Primary Contact" value={clinic.phone || "Not set"} icon="📞" />
                    <InfoBox label="Email Endpoint" value={clinic.email || "Not set"} icon="✉️" />
                    <InfoBox label="Geo Location" value={clinic.address || "Not set"} icon="📍" fullWidth />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function InfoBox({ label, value, icon, fullWidth = false }: { label: string; value: string; icon: string; fullWidth?: boolean }) {
  return (
    <div className={fullWidth ? "col-12" : "col-md-6 col-lg-4"}>
      <div className="p-4 rounded-4 transition-all h-100" 
           style={{ 
             background: "rgba(255, 255, 255, 0.02)", 
             border: "1px solid rgba(255, 255, 255, 0.05)",
             transition: "0.3s" 
           }}>
        <div className="d-flex align-items-center gap-2 mb-3">
          <span style={{ fontSize: "1.2rem", filter: "drop-shadow(0 0 5px rgba(255,255,255,0.2))" }}>{icon}</span>
          <div className="text-info small fw-bold text-uppercase tracking-widest" style={{ fontSize: "0.65rem", opacity: 0.7 }}>{label}</div>
        </div>
        <div className="text-white fw-bold text-truncate" style={{ fontSize: "0.95rem" }}>{value}</div>
      </div>
    </div>
  );
}
