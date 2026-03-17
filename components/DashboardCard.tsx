"use client";

interface DashboardCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
  color?: string; // Kept for prop compatibility
  trend?: { value: string; positive: boolean };
}

export default function DashboardCard({
  title,
  value,
  subtitle,
  icon,
  trend,
}: DashboardCardProps) {
  return (
    <div className="card medical-card h-100">
      <div className="card-body p-4 d-flex flex-column justify-content-between">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <h6 className="card-subtitle text-muted fw-semibold">{title}</h6>
          <div className="bg-light border rounded d-flex align-items-center justify-content-center" style={{ width: "40px", height: "40px", fontSize: "1.2rem" }}>
            {icon}
          </div>
        </div>
        
        <div>
          <h2 className="card-title fw-bold mb-0">{value}</h2>
          {subtitle && (
            <p className="small text-muted mt-1 mb-0">{subtitle}</p>
          )}
          {trend && (
            <div className="mt-2 d-flex align-items-center gap-2">
              <span className={`badge ${trend.positive ? "bg-success" : "bg-danger"}`}>
                {trend.positive ? "↑" : "↓"} {trend.value}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
