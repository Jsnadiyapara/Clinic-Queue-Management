"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";
import Loader from "../../../components/Loader";
import Table from "../../../components/Table";
import Modal from "../../../components/Modal";
import api from "../../services/api";
import { isAuthenticated, getUser } from "../../lib/auth";
import { Appointment } from "../../types";
import Link from "next/link";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-light text-dark border",
  confirmed: "bg-primary text-white",
  cancelled: "bg-danger text-white",
  completed: "bg-success text-white",
};

const formatDate = (dateString: string) => {
  if (!dateString) return "—";

  const raw = String(dateString).trim();
  if (!raw) return "—";

  let d: Date;
  const ymdMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (ymdMatch) {
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]);
    const day = Number(ymdMatch[3]);
    d = new Date(Date.UTC(year, month - 1, day));
  } else {
    d = new Date(raw);
  }

  if (isNaN(d.getTime())) return "—";

  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function PatientAppointmentsPage() {

  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) { router.replace("/login"); return; }
    const user = getUser();
    if (user?.role !== "Patient") { router.replace("/login"); return; }
    fetchAppointments();
  }, [router]);

  const fetchAppointments = async () => {
    try {
      const res = await api.get("/appointments/my");
      setAppointments(res.data);
    } catch {
      setError("Unable to retrieve appointment records.");
    } finally {
      setLoading(false);
    }
  };

  const counts = {
    total: appointments.length,
    pending: appointments.filter((a) => a.status === "pending").length,
    confirmed: appointments.filter((a) => a.status === "confirmed").length,
    completed: appointments.filter((a) => a.status === "completed").length,
  };

  const openAppointmentDetails = async (appointmentId: string) => {
    setDetailLoading(true);
    try {
      const res = await api.get(`/appointments/${appointmentId}`);
      setSelectedAppointment(res.data);
    } catch {
      setError("Error fetching details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const columns = [

    {
      key: "date",
      label: "DATE",
      render: (row: Appointment) => (
        <span className="fw-bold text-dark">
          {formatDate(
            (row as Appointment & { appointmentDate?: string }).appointmentDate ??
            row.date
          )}
        </span>
      ),
    },

    {
      key: "status",
      label: "STATUS",
      render: (row: Appointment) => (
        <span className={`badge ${STATUS_STYLES[row.status] ?? "bg-light text-dark border"}`}>
          {row.status}
        </span>
      ),
    },

    {
      key: "actions",
      label: "ACTIONS",
      render: (row: Appointment) => (
        <button
          type="button"
          onClick={() => openAppointmentDetails(row.id)}
          className="btn btn-sm btn-dark"
        >
          Details
        </button>
      ),
    },

  ];

  if (loading)
    return (
      <DashboardLayout pageTitle="Appointment Records">
        <Loader variant="skeleton" rows={6} />
      </DashboardLayout>
    );

  return (
    <DashboardLayout pageTitle="Appointment History">

      <div className="animate-fadeIn">

        <div className="row g-0 border bg-white shadow-sm mb-4 medical-card overflow-hidden">
          <StatBox label="Total Records" value={counts.total} />
          <StatBox label="Pending Action" value={counts.pending} color="text-warning" />
          <StatBox label="Confirmed" value={counts.confirmed} color="text-primary" />
          <StatBox label="Completed" value={counts.completed} color="text-success" />
        </div>

        <div className="d-flex align-items-center justify-content-between border-bottom border-dark border-2 pb-2 mb-3 mt-5">
          <h2 className="h6 fw-bolder text-uppercase tracking-widest text-dark fst-italic mb-0">
            Clinical Records
          </h2>

          <Link
            href="/patient/book"
            className="btn btn-dark btn-sm fw-bold text-uppercase shadow-sm"
          >
            New Appointment +
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger font-monospace text-uppercase fw-bold small py-2">
            {error}
          </div>
        )}

        <div className="bg-white shadow-sm medical-card p-0">
          <Table
            columns={columns}
            data={appointments}
            emptyMessage="No medical records found."
            pageSize={10}
          />
        </div>

      </div>

    </DashboardLayout>
  );
}

function StatBox({ label, value, color = "text-dark" }: { label: string; value: number; color?: string }) {
  return (
    <div className="col border-end p-3 text-center">
      <p className="small fw-bold text-muted text-uppercase mb-1">{label}</p>
      <p className={`h3 fw-bolder mb-0 ${color}`}>{value}</p>
    </div>
  );
}