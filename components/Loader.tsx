"use client";

interface LoaderProps {
  size?: "sm" | "md" | "lg";
  text?: string;
  fullScreen?: boolean;
  variant?: "spinner" | "skeleton";
  rows?: number;
}

export default function Loader({
  size = "md",
  text,
  fullScreen,
  variant = "spinner",
  rows = 5,
}: LoaderProps) {
  const isSmall = size === "sm";
  const spinnerClass = isSmall ? "spinner-border-sm" : size === "lg" ? "spinner-border" : "spinner-border";

  const skeleton = (
    <div className="placeholder-glow w-100 placeholder-wave">
      <div className="placeholder col-12 mb-3 bg-secondary rounded" style={{ height: "40px", opacity: 0.1 }}></div>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="placeholder col-12 mb-2 bg-secondary rounded" style={{ height: "48px", opacity: 0.05 }} />
      ))}
    </div>
  );

  const spinner = (
    <div className="d-flex flex-column align-items-center justify-content-center gap-3">
      <div className={`spinner-border text-primary ${spinnerClass}`} role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      {text && <div className="text-muted small fw-semibold text-center mt-2">{text}</div>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="position-fixed top-0 start-0 w-100 h-100 bg-white" style={{ zIndex: 1060, opacity: 0.8 }}>
        <div className="d-flex align-items-center justify-content-center h-100 p-4">
          <div className="w-100" style={{ maxWidth: "600px" }}>
             {variant === "skeleton" ? skeleton : spinner}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-5 w-100 d-flex justify-content-center">
      {variant === "skeleton" ? <div className="w-100">{skeleton}</div> : spinner}
    </div>
  );
}
