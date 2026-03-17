"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../../components/DashboardLayout";
import Loader from "../../../components/Loader";
import api from "../../services/api";
import { isAuthenticated, getUser } from "../../lib/auth";
import { Prescription } from "../../types";

export default function PatientPrescriptionsPage() {
  const router = useRouter();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) { router.replace("/login"); return; }
    const user = getUser();
    if (user?.role !== "Patient") { router.replace("/login"); return; }
    fetchPrescriptions();
  }, [router]);

  const fetchPrescriptions = async () => {
    try {
      const res = await api.get("/prescriptions/my");
      setPrescriptions(res.data);
    } catch {
      setError("Failed to load prescriptions.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <DashboardLayout pageTitle="My Prescriptions"><Loader text="Loading prescriptions…" /></DashboardLayout>;

  return (
    <DashboardLayout pageTitle="My Prescriptions">
      <div className="animate-fadeIn">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <h2 className="h5 fw-bold text-dark mb-0">My Prescriptions</h2>
          <span className="badge bg-light text-dark shadow-sm">{prescriptions.length} total</span>
        </div>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        {prescriptions.length === 0 && !error ? (
          <div className="card medical-card border-0 shadow-sm text-center py-5">
            <div className="card-body">
              <div className="display-4 mb-3">💊</div>
              <h5 className="fw-bold text-muted">No prescriptions yet</h5>
              <p className="text-muted small">Prescriptions from your doctors will appear here</p>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {prescriptions.map((p) => (
              <div key={p.id} className="col-12">
                <div className="card medical-card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-start justify-content-between mb-3 border-bottom pb-3">
                      <div>
                        <h6 className="fw-bold text-dark mb-1">Dr. {p.doctorName ?? "Unknown"}</h6>
                        <small className="text-muted">
                          {p.createdAt ? new Date(p.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                        </small>
                      </div>
                      <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-2 py-1 rounded-pill">
                        {(p.medicines ?? []).length} medicine{(p.medicines ?? []).length !== 1 ? "s" : ""}
                      </span>
                    </div>

                    {/* Medicine table */}
                    {(p.medicines ?? []).length > 0 && (
                      <div className="table-responsive bg-light rounded px-2">
                        <table className="table table-borderless table-sm mb-0">
                          <thead className="border-bottom border-secondary border-opacity-25">
                            <tr className="small text-muted text-uppercase fw-bold" style={{ fontSize: "0.75rem" }}>
                              <th className="py-2">Medicine</th>
                              <th className="py-2">Dosage</th>
                              <th className="py-2">Frequency</th>
                              <th className="py-2">Duration</th>
                            </tr>
                          </thead>
                          <tbody>
                            {p.medicines.map((m, i) => (
                              <tr key={i} className="small align-middle">
                                <td className="py-2 fw-semibold text-dark">{m.name}</td>
                                <td className="py-2 text-muted">{m.dosage}</td>
                                <td className="py-2 text-muted">{m.frequency}</td>
                                <td className="py-2 text-muted">{m.duration}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {p.notes && (
                      <div className="mt-3 p-3 rounded bg-info bg-opacity-10 border border-info border-opacity-25 text-primary small">
                        <span className="fw-bold">Notes: </span>{p.notes}
                      </div>
                    )}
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
