"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";
import Loader from "../../../components/Loader";
import api from "../../services/api";
import { isAuthenticated, getUser } from "../../lib/auth";
import { QueueItem } from "../../types";
import Link from "next/link";

const STATUS_STYLES: Record<string, string> = {
  waiting: "bg-warning text-dark",
  in_progress: "bg-primary text-white",
  done: "bg-success text-white",
  skipped: "bg-secondary text-white",
};

export default function DoctorQueuePage() {
  const router = useRouter();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) { router.replace("/login"); return; }
    const user = getUser();
    if (user?.role !== "Doctor") { router.replace("/login"); return; }
    fetchQueue();
  }, [router]);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await api.get("/doctor/queue");
      setQueue(res.data);
    } catch {
      setError("Failed to load queue.");
    } finally {
      setLoading(false);
    }
  };

  const counts = {
    total: queue.length,
    waiting: queue.filter((q) => q.status === "waiting").length,
    inProgress: queue.filter((q) => q.status === "in_progress").length,
    done: queue.filter((q) => q.status === "done").length,
  };

  return (
    <DashboardLayout pageTitle="My Queue">
      <div className="animate-fadeIn">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <h2 className="h5 fw-bold text-dark mb-0">Today&apos;s Patients</h2>
          <button
            onClick={fetchQueue}
            className="btn btn-outline-secondary btn-sm rounded-pill px-3 shadow-sm fw-semibold"
          >
            🔄 Refresh
          </button>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3">
            <DashboardCard title="Total Patients" value={counts.total} icon="👥" />
          </div>
          <div className="col-6 col-lg-3">
            <DashboardCard title="Waiting" value={counts.waiting} icon="⏳" />
          </div>
          <div className="col-6 col-lg-3">
            <DashboardCard title="Consulting" value={counts.inProgress} icon="🩺" />
          </div>
          <div className="col-6 col-lg-3">
            <DashboardCard title="Completed" value={counts.done} icon="✅" />
          </div>
        </div>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        {loading ? (
          <Loader variant="skeleton" rows={5} text="Loading queue…" />
        ) : (
          <div className="card medical-card border-0 shadow-sm rounded-4">
            {queue.length === 0 ? (
              <div className="card-body py-5 text-center text-muted">
                <div className="display-4 mb-3">🎉</div>
                <h5 className="fw-semibold text-dark">All caught up!</h5>
                <p className="mb-0">No more patients in your queue</p>
              </div>
            ) : (
              <div className="list-group list-group-flush rounded-4 overflow-hidden">
                {queue.map((item) => (
                  <div
                    key={item.id}
                    className="list-group-item list-group-item-action d-flex align-items-center gap-3 px-4 py-3 border-bottom"
                  >
                    <div 
                      className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                      style={{ width: "40px", height: "40px" }}
                    >
                      {item.queueNumber ?? "—"}
                    </div>
                    
                    <div className="flex-grow-1 min-w-0 text-truncate">
                      <h6 className="mb-1 text-dark fw-bold text-truncate">{item.patientName}</h6>
                      <small className="text-muted">Appointment #{item.appointmentId}</small>
                    </div>

                    <span className={`badge ${STATUS_STYLES[item.status] ?? "bg-light text-dark"} text-uppercase px-2 py-1 rounded-pill d-none d-sm-inline-block shadow-sm`}>
                      {item.status.replace("_", " ")}
                    </span>

                    <div className="d-flex gap-2 flex-shrink-0">
                      <Link
                        href={`/doctor/prescription?appointmentId=${item.appointmentId}`}
                        className="btn btn-sm btn-outline-success border-2 fw-semibold shadow-sm"
                      >
                        💊 Rx
                      </Link>
                      <Link
                        href={`/doctor/report?appointmentId=${item.appointmentId}`}
                        className="btn btn-sm btn-outline-primary border-2 fw-semibold shadow-sm"
                      >
                        📄 Report
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
