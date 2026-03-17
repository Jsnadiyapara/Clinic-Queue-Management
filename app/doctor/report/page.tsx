"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DashboardLayout from "../../../components/DashboardLayout";
import Loader from "../../../components/Loader";
import api from "../../services/api";
import { isAuthenticated, getUser } from "../../lib/auth";

function ReportForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointmentId") ?? "";

  const [form, setForm] = useState({
    diagnosis: "",
    findings: "",
    recommendations: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) { router.replace("/login"); return; }
    const user = getUser();
    if (user?.role !== "Doctor") { router.replace("/login"); return; }
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!appointmentId) {
      setError("Please open this form from queue so an appointment is selected.");
      return;
    }

    setLoading(true);
    try {
      await api.post(`/reports/${appointmentId}`, form);
      setSuccess(true);
      setToast("Medical report saved successfully.");
      setTimeout(() => setToast(""), 2200);
      setTimeout(() => router.push("/doctor/queue"), 1800);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? "Failed to save report.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout pageTitle="Add Report">
      <div className="container animate-fadeIn" style={{ maxWidth: "700px" }}>
        {toast && (
          <div className="toast align-items-center text-white bg-success border-0 show position-fixed top-0 end-0 m-3" style={{ zIndex: 1060 }} role="alert">
            <div className="d-flex">
              <div className="toast-body fw-bold">
                ✅ {toast}
              </div>
            </div>
          </div>
        )}

        <div className="card medical-card border-0 shadow-sm rounded-4 p-3 p-md-5">
          <div className="d-flex align-items-center gap-3 mb-4">
            <div 
              className="bg-primary bg-opacity-10 text-primary rounded d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: "48px", height: "48px", fontSize: "1.5rem" }}
            >
              📄
            </div>
            <div>
              <h4 className="mb-0 fw-bold text-dark">Add Medical Report</h4>
              {appointmentId && (
                <small className="text-muted">Appointment #{appointmentId}</small>
              )}
            </div>
          </div>

          {success ? (
            <div className="text-center py-5">
              <div 
                className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{ width: "64px", height: "64px", fontSize: "2rem" }}
              >
                ✅
              </div>
              <h5 className="fw-bold text-dark">Report Saved!</h5>
              <p className="text-muted">Going back to queue…</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {error && (
                <div className="alert alert-danger" role="alert">
                  ⚠️ {error}
                </div>
              )}

              <div className="mb-3">
                <label className="form-label fw-semibold text-dark">Diagnosis *</label>
                <input
                  type="text"
                  name="diagnosis"
                  value={form.diagnosis}
                  onChange={handleChange}
                  required
                  placeholder="Primary diagnosis"
                  className="form-control shadow-sm"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold text-dark">Findings</label>
                <textarea
                  name="findings"
                  value={form.findings}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Clinical findings, test results, observations…"
                  className="form-control shadow-sm"
                />
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold text-dark">Recommendations</label>
                <textarea
                  name="recommendations"
                  value={form.recommendations}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Treatment plans, lifestyle changes, follow-up schedule…"
                  className="form-control shadow-sm"
                />
              </div>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="btn btn-light border py-2 fw-semibold w-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary shadow py-2 fw-bold w-50"
                >
                  {loading ? (
                    <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Saving…</>
                  ) : (
                    "📄 Save Report"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function DoctorReportPage() {
  return (
    <Suspense fallback={<DashboardLayout pageTitle="Add Report"><Loader text="Loading…" /></DashboardLayout>}>
      <ReportForm />
    </Suspense>
  );
}
