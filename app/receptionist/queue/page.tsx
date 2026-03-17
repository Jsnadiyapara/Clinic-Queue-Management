"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";
import Loader from "../../../components/Loader";
import api from "../../services/api";
import { isAuthenticated, getUser } from "../../lib/auth";
import { QueueItem } from "../../types";

const STATUS_CONFIG: Record<
  string,
  { label: string; style: string; next: string | null; nextLabel: string }
> = {
  waiting: {
    label: "Waiting",
    style: "bg-warning text-dark",
    next: "in_progress",
    nextLabel: "▶ Start",
  },
  in_progress: {
    label: "In Progress",
    style: "bg-primary text-white",
    next: "done",
    nextLabel: "✓ Done",
  },
  done: {
    label: "Done",
    style: "bg-success text-white",
    next: null,
    nextLabel: "",
  },
  skipped: {
    label: "Skipped",
    style: "bg-secondary text-white",
    next: null,
    nextLabel: "",
  },
};

export default function ReceptionistQueuePage() {
  const router = useRouter();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [date, setDate] = useState("");
  // `mounted` prevents SSR/client hydration mismatch for any date-dependent renders
  const [mounted, setMounted] = useState(false);

  const isValidDateInput = (value: string) => {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const parsed = new Date(Date.UTC(year, month - 1, day));

    return (
      !isNaN(parsed.getTime()) &&
      parsed.getUTCFullYear() === year &&
      parsed.getUTCMonth() + 1 === month &&
      parsed.getUTCDate() === day
    );
  };

  // Auth check + set today's date (all browser-only APIs are safe here in useEffect)
  useEffect(() => {
    setMounted(true);

    if (!isAuthenticated()) { router.replace("/login"); return; }
    const user = getUser();
    if (user?.role !== "Receptionist") { router.replace("/login"); return; }

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    setDate(`${year}-${month}-${day}`);
  }, [router]);

  // Only fetch after `mounted` (client) and `date` has been set to a non-empty value
  useEffect(() => {
    if (!mounted) return; // skip the SSR pass entirely
    fetchQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, mounted]);

  const fetchQueue = async () => {
    setLoading(true);
    setError("");
    try {
      const cleanedDate = date.trim();
      const endpoint =
        cleanedDate && isValidDateInput(cleanedDate)
          ? `/queue?date=${encodeURIComponent(cleanedDate)}`
          : "/queue";

      const res = await api.get(endpoint);
      setQueue(res.data);
    } catch {
      setError("Failed to load queue.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    setUpdating(id);
    try {
      await api.patch(`/queue/${id}`, { status: newStatus });
      setQueue((q) =>
        q.map((item) => (item.id === id ? { ...item, status: newStatus as QueueItem["status"] } : item))
      );
      setToast("Queue status updated.");
      setTimeout(() => setToast(""), 2000);
    } catch {
      setError("Failed to update status.");
    } finally {
      setUpdating(null);
    }
  };

  const skipPatient = async (id: string) => {
    await updateStatus(id, "skipped");
  };

  const counts = {
    total: queue.length,
    waiting: queue.filter((q) => q.status === "waiting").length,
    inProgress: queue.filter((q) => q.status === "in_progress").length,
    done: queue.filter((q) => q.status === "done").length,
  };

  // Safe: only evaluated after `mounted === true` (never on server)
  const queueTitle =
    mounted && date && isValidDateInput(date)
      ? `Queue for ${new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}`
      : "All Queue Patients";

  return (
    <DashboardLayout pageTitle="Daily Queue">
      <div className="animate-fadeIn">
        {toast && (
          <div className="toast align-items-center text-white bg-success border-0 show position-fixed top-0 end-0 m-3" style={{ zIndex: 1060 }} role="alert" aria-live="assertive" aria-atomic="true">
            <div className="d-flex">
              <div className="toast-body fw-bold">
                ✅ {toast}
              </div>
            </div>
          </div>
        )}

        {/* Date picker + refresh */}
        <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
          <div className="d-flex align-items-center gap-2">
            <label className="fw-semibold text-dark mb-0 small text-nowrap">Queue Date:</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="form-control form-control-sm border shadow-sm"
              style={{ maxWidth: "200px" }}
            />
          </div>
          <button
            onClick={fetchQueue}
            className="btn btn-outline-secondary btn-sm rounded-pill px-3 shadow-sm fw-semibold"
          >
            🔄 Refresh
          </button>
        </div>

        {/* Cards */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3">
            <DashboardCard title="Total" value={counts.total} icon="🗓️" />
          </div>
          <div className="col-6 col-lg-3">
            <DashboardCard title="Waiting" value={counts.waiting} icon="⏳" />
          </div>
          <div className="col-6 col-lg-3">
            <DashboardCard title="In Progress" value={counts.inProgress} icon="▶️" />
          </div>
          <div className="col-6 col-lg-3">
            <DashboardCard title="Completed" value={counts.done} icon="✅" />
          </div>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">{error}</div>
        )}

        {loading ? (
          <Loader variant="skeleton" rows={6} text="Loading queue…" />
        ) : (
          <div className="card medical-card border-0 shadow-sm rounded-4">
            <div className="card-header bg-white border-bottom p-4 d-flex align-items-center justify-content-between">
              <h5 className="mb-0 fw-bold text-dark">{queueTitle}</h5>
              <span className="badge bg-light text-dark shadow-sm">{queue.length} patients</span>
            </div>

            {queue.length === 0 ? (
              <div className="card-body py-5 text-center text-muted">
                <div className="display-4 mb-3">📭</div>
                <h5 className="fw-bold text-dark">No queue for this date</h5>
              </div>
            ) : (
              <div className="table-responsive rounded-bottom">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="px-4 py-3">Token</th>
                      <th className="px-4 py-3">Patient</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Time Slot</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {queue.map((item) => {
                      const cfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.waiting;

                      return (
                        <tr key={item.id}>
                          <td className="px-4 py-3 fw-bold">{item.tokenNumber ?? item.queueNumber ?? "—"}</td>
                          <td className="px-4 py-3">
                            <div className="min-w-0 text-truncate">
                              <h6 className="mb-1 text-dark fw-bold text-truncate">{item.patientName ?? "—"}</h6>
                              {item.doctorName && (
                                <small className="text-muted d-block text-truncate">Dr. {item.doctorName}</small>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">{item.phoneNumber ?? "—"}</td>
                          <td className="px-4 py-3">{item.timeSlot ?? item.date ?? "—"}</td>
                          <td className="px-4 py-3">
                            <span className={`badge ${cfg.style} rounded-pill px-2 py-1 shadow-sm`}>
                              {cfg.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="d-flex align-items-center gap-2 flex-shrink-0">
                              <button
                                onClick={() => updateStatus(item.id, "in_progress")}
                                disabled={updating === item.id || item.status !== "waiting"}
                                className="btn btn-sm btn-primary fw-bold px-3 rounded-pill shadow-sm"
                              >
                                {updating === item.id ? "…" : "Start"}
                              </button>
                              <button
                                onClick={() => skipPatient(item.id)}
                                disabled={updating === item.id || item.status !== "waiting"}
                                className="btn btn-sm btn-light border fw-bold text-secondary px-3 rounded-pill shadow-sm"
                              >
                                Skip
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
