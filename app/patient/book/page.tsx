"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DashboardLayout from "../../../components/DashboardLayout";
import { getUser, isAuthenticated } from "../../lib/auth";
import api from "../../services/api";

export default function BookAppointmentPage() {

  const router = useRouter();

  const [mounted, setMounted] = useState(false);

  const [form, setForm] = useState({
    appointmentDate: "",
    timeSlot: "",
    reason: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  /* Prevent hydration mismatch */
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {

    if (!mounted) return;

    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    const user = getUser();

    if (user?.role !== "Patient") {
      router.replace("/login");
      return;
    }

  }, [router, mounted]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm((f) => ({
      ...f,
      [e.target.name]: e.target.value,
    }));
  };

  /* 15 Minute Slot Generator */
  const generateTimeSlots = () => {

    const slots: string[] = [];

    let start = 9 * 60;
    let end = 17 * 60;

    while (start < end) {

      const h1 = Math.floor(start / 60);
      const m1 = start % 60;

      const next = start + 15;

      const h2 = Math.floor(next / 60);
      const m2 = next % 60;

      const format = (h:number,m:number) =>
        `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;

      slots.push(`${format(h1,m1)}-${format(h2,m2)}`);

      start = next;
    }

    return slots;
  };

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      const formattedDate = new Date(form.appointmentDate)
        .toISOString()
        .split("T")[0];

      await api.post("/appointments", {
        appointmentDate: formattedDate,
        timeSlot: form.timeSlot
      });

      setSuccess(true);

      setToast("Appointment booked successfully.");

      setTimeout(() => setToast(""), 2200);
      setTimeout(() => router.push("/patient/appointments"), 1800);

    } catch (err: unknown) {

      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to book appointment.";

      setError(msg);

    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (

    <DashboardLayout pageTitle="Book Appointment">

      <div className="container animate-fadeIn" style={{ maxWidth: "700px" }}>

        {toast && (
          <div className="toast align-items-center text-white bg-success border-0 show position-fixed top-0 end-0 m-3">
            <div className="d-flex">
              <div className="toast-body fw-bold">✅ {toast}</div>
            </div>
          </div>
        )}

        <div className="card medical-card border-0 shadow-sm rounded-4 p-3 p-md-5">

          <div className="d-flex align-items-center gap-3 mb-4">
            <div
              className="bg-primary bg-opacity-10 text-primary rounded d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: "48px", height: "48px", fontSize: "1.5rem" }}
            >
              📅
            </div>

            <div>
              <h4 className="mb-0 fw-bold text-dark">Book Appointment</h4>
              <small className="text-muted">
                Fill in the details to schedule a visit
              </small>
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

              <h5 className="fw-bold text-dark">Appointment Booked!</h5>
              <p className="text-muted">Redirecting to your appointments…</p>
            </div>

          ) : (

            <form onSubmit={handleSubmit}>

              {error && (
                <div className="alert alert-danger">
                  ⚠️ {error}
                </div>
              )}

              <div className="row g-3 mb-3">

                <div className="col-md-6">

                  <label className="form-label fw-semibold">
                    Date *
                  </label>

                  <input
                    type="date"
                    name="appointmentDate"
                    value={form.appointmentDate}
                    onChange={handleChange}
                    required
                    min={new Date().toISOString().split("T")[0]}
                    className="form-control shadow-sm"
                  />

                </div>

                <div className="col-md-6">

                  <label className="form-label fw-semibold">
                    Select Time Slot
                  </label>

                  <select
                    name="timeSlot"
                    value={form.timeSlot}
                    onChange={handleChange}
                    required
                    className="form-control shadow-sm"
                  >

                    <option value="">Select slot</option>

                    {generateTimeSlots().map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}

                  </select>

                </div>

              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary shadow w-100 py-2 fw-bold"
              >
                {loading ? "Booking..." : "📅 Book Appointment"}
              </button>

            </form>

          )}

        </div>

      </div>

    </DashboardLayout>
  );
}