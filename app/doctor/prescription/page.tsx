"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DashboardLayout from "../../../components/DashboardLayout";
import Loader from "../../../components/Loader";
import api from "../../services/api";
import { isAuthenticated, getUser } from "../../lib/auth";

interface Medicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

function PrescriptionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointmentId") ?? "";

  const [medicines, setMedicines] = useState<Medicine[]>([
    { name: "", dosage: "", frequency: "", duration: "" },
  ]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) { router.replace("/login"); return; }
    const user = getUser();
    if (user?.role !== "Doctor") { router.replace("/login"); return; }
  }, [router]);

  const addMedicine = () =>
    setMedicines((m) => [...m, { name: "", dosage: "", frequency: "", duration: "" }]);

  const removeMedicine = (idx: number) =>
    setMedicines((m) => m.filter((_, i) => i !== idx));

  const updateMedicine = (idx: number, field: keyof Medicine, value: string) =>
    setMedicines((m) => m.map((med, i) => (i === idx ? { ...med, [field]: value } : med)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!appointmentId) {
      setError("Please open this form from queue so an appointment is selected.");
      return;
    }

    setLoading(true);
    try {
      await api.post(`/prescriptions/${appointmentId}`, { medicines, notes });
      setSuccess(true);
      setToast("Prescription saved successfully.");
      setTimeout(() => setToast(""), 2200);
      setTimeout(() => router.push("/doctor/queue"), 1800);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? "Failed to save prescription.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout pageTitle="Add Prescription">
      <div className="container animate-fadeIn" style={{ maxWidth: "800px" }}>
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
              💊
            </div>
            <div>
              <h4 className="mb-0 fw-bold text-dark">Add Prescription</h4>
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
              <h5 className="fw-bold text-dark">Prescription Saved!</h5>
              <p className="text-muted">Going back to queue…</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {error && (
                <div className="alert alert-danger" role="alert">
                  ⚠️ {error}
                </div>
              )}

              {/* Medicines */}
              <div className="mb-4">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <label className="fw-semibold text-dark mb-0">Medicines</label>
                  <button
                    type="button"
                    onClick={addMedicine}
                    className="btn btn-sm btn-outline-primary shadow-sm fw-bold rounded-pill px-3"
                  >
                    ➕ Add Medicine
                  </button>
                </div>

                <div className="d-flex flex-column gap-3">
                  {medicines.map((med, idx) => (
                    <div key={idx} className="card bg-light border p-3 rounded-4 shadow-sm">
                      <div className="d-flex align-items-center justify-content-between mb-2">
                        <small className="text-muted fw-bold text-uppercase">Medicine {idx + 1}</small>
                        {medicines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeMedicine(idx)}
                            className="btn btn-sm btn-link text-danger p-0 text-decoration-none fw-bold"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="row g-2">
                        <div className="col-12">
                          <input
                            placeholder="Medicine name *"
                            value={med.name}
                            onChange={(e) => updateMedicine(idx, "name", e.target.value)}
                            required
                            className="form-control form-control-sm"
                          />
                        </div>
                        <div className="col-6 col-md-4">
                          <input
                            placeholder="Dosage (500mg)"
                            value={med.dosage}
                            onChange={(e) => updateMedicine(idx, "dosage", e.target.value)}
                            required
                            className="form-control form-control-sm"
                          />
                        </div>
                        <div className="col-6 col-md-4">
                          <input
                            placeholder="Freq (3x/day)"
                            value={med.frequency}
                            onChange={(e) => updateMedicine(idx, "frequency", e.target.value)}
                            required
                            className="form-control form-control-sm"
                          />
                        </div>
                        <div className="col-12 col-md-4">
                          <input
                            placeholder="Duration (5 days)"
                            value={med.duration}
                            onChange={(e) => updateMedicine(idx, "duration", e.target.value)}
                            required
                            className="form-control form-control-sm"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="mb-4">
                <label className="form-label fw-semibold text-dark">Additional Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Dietary advice, warnings, follow-up notes…"
                  className="form-control shadow-sm"
                />
              </div>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="btn btn-light border flex-grow-1 py-2 fw-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary flex-grow-1 py-2 fw-bold shadow"
                >
                  {loading ? (
                    <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Saving…</>
                  ) : (
                    "💊 Save Prescription"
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

export default function DoctorPrescriptionPage() {
  return (
    <Suspense fallback={<DashboardLayout pageTitle="Add Prescription"><Loader text="Loading…" /></DashboardLayout>}>
      <PrescriptionForm />
    </Suspense>
  );
}
