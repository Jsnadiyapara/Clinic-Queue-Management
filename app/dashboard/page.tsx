"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getRoleRedirect, getUser, isAuthenticated } from "../lib/auth";

export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }
    const user = getUser();
    if (user) {
      router.replace(getRoleRedirect(user.role));
    }
  }, [router]);

  return (
    <div 
      className="min-vh-100 d-flex flex-column align-items-center justify-content-center position-relative overflow-hidden" 
      style={{ backgroundColor: "#0a0a0c", color: "#fff" }}
    >
      {/* Dynamic Background Glows */}
      <div className="position-absolute top-0 start-0 translate-middle" style={{ width: "400px", height: "400px", background: "radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)" }}></div>
      <div className="position-absolute bottom-0 end-0 translate-middle-y" style={{ width: "400px", height: "400px", background: "radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 70%)" }}></div>

      <div 
        className="d-flex flex-column align-items-center justify-content-center p-5 position-relative"
        style={{ 
          width: "320px", 
          height: "320px",
          background: "rgba(255, 255, 255, 0.03)",
          backdropFilter: "blur(10px)",
          borderRadius: "40px",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)"
        }}
      >
        {/* Futuristic Hexagon Loader */}
        <div className="mb-4 position-relative d-flex align-items-center justify-content-center">
          <div className="scanner"></div>
          <div 
            className="d-flex align-items-center justify-content-center"
            style={{ 
              width: "70px", 
              height: "70px", 
              background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
              borderRadius: "18px",
              fontSize: "1.8rem",
              boxShadow: "0 0 30px rgba(139, 92, 246, 0.4)"
            }}
          >
            ⚡
          </div>
        </div>

        {/* Status Text */}
        <h5 className="fw-bold mb-1 tracking-tight" style={{ background: "linear-gradient(to right, #fff, #94a3b8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Authenticating
        </h5>
        <p className="text-info small fw-bold text-uppercase mb-4" style={{ letterSpacing: "3px", fontSize: "0.65rem", opacity: 0.8 }}>
          Secure Handshake
        </p>

        {/* Cyber Loading Bar */}
        <div 
          className="w-75 rounded-pill overflow-hidden" 
          style={{ height: "4px", backgroundColor: "rgba(255,255,255,0.05)" }}
        >
          <div className="h-100 cyber-progress"></div>
        </div>
      </div>
      
      <div className="mt-4 d-flex align-items-center gap-2">
        <span className="spinner-grow spinner-grow-sm text-info" role="status"></span>
        <p className="m-0 text-secondary small fw-medium tracking-widest text-uppercase">
          Clinic <span className="text-white">OS</span>
        </p>
      </div>

      <style jsx>{`
        .scanner {
          position: absolute;
          width: 100px;
          height: 100px;
          border: 2px solid #06b6d4;
          border-radius: 24px;
          animation: scan 2s infinite ease-in-out;
          opacity: 0.3;
        }
        @keyframes scan {
          0% { transform: scale(0.8); opacity: 0; }
          50% { transform: scale(1.2); opacity: 0.5; }
          100% { transform: scale(1.4); opacity: 0; }
        }
        .cyber-progress {
          width: 40%;
          background: linear-gradient(90deg, #8b5cf6, #06b6d4);
          box-shadow: 0 0 15px #06b6d4;
          animation: slide 1.5s infinite ease-in-out;
        }
        @keyframes slide {
          0% { transform: translateX(-150%); }
          100% { transform: translateX(250%); }
        }
      `}</style>
    </div>
  );
}
