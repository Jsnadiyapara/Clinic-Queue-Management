"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../../components/DashboardLayout";
import Loader from "../../../components/Loader";
import api from "../../services/api";
import { isAuthenticated, getUser } from "../../lib/auth";
import { Report } from "../../types";

export default function PatientReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) { router.replace("/login"); return; }
    const user = getUser();
    if (user?.role !== "Patient") { router.replace("/login"); return; }
    fetchReports();
  }, [router]);

  const fetchReports = async () => {
    try {
      const res = await api.get("/reports/my");
      setReports(res.data);
    } catch {
      setError("Failed to load reports.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <DashboardLayout pageTitle="My Reports"><Loader text="Loading reports…" /></DashboardLayout>;

  return (
    <DashboardLayout pageTitle="My Reports">
      <div className="animate-fadeIn">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <h2 className="h5 fw-bold text-dark mb-0">My Reports</h2>
          <span className="badge bg-light text-dark shadow-sm">{reports.length} total</span>
        </div>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        {reports.length === 0 && !error ? (
          <div className="card medical-card border-0 shadow-sm text-center py-5">
            <div className="card-body">
              <div className="display-4 mb-3">📄</div>
              <h5 className="fw-bold text-muted">No reports yet</h5>
              <p className="text-muted small">Medical reports from your doctors will appear here</p>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {reports.map((r) => (
              <div key={r.id} className="col-12 col-xl-6">
                <div className="card medical-card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-start justify-content-between mb-4">
                      <div>
                        <h6 className="fw-bold text-dark mb-1">Dr. {r.doctorName ?? "Unknown"}</h6>
                        <small className="text-muted">
                          {r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                        </small>
                      </div>
                      <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-2 py-1 rounded-pill">
                        Medical Report
                      </span>
                    </div>

                    <div className="d-flex flex-column gap-3">
                      <div className="p-3 rounded bg-light border">
                        <small className="fw-bold text-uppercase text-muted d-block mb-1" style={{ fontSize: "0.75rem", letterSpacing: "1px" }}>Diagnosis</small>
                        <p className="mb-0 fw-semibold text-dark small">{r.diagnosis}</p>
                      </div>
                      {r.findings && (
                        <div className="p-3 rounded bg-warning bg-opacity-10 border border-warning border-opacity-25">
                          <small className="fw-bold text-uppercase text-warning text-darken d-block mb-1" style={{ fontSize: "0.75rem", letterSpacing: "1px" }}>Findings</small>
                          <p className="mb-0 text-dark small">{r.findings}</p>
                        </div>
                      )}
                      {r.recommendations && (
                        <div className="p-3 rounded bg-success bg-opacity-10 border border-success border-opacity-25">
                          <small className="fw-bold text-uppercase text-success d-block mb-1" style={{ fontSize: "0.75rem", letterSpacing: "1px" }}>Recommendations</small>
                          <p className="mb-0 text-dark small">{r.recommendations}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
