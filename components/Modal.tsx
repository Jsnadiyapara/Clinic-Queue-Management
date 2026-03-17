"use client";

import { useEffect } from "react";

interface ModalProps {
  isOpen: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg";
}

const sizeClassMap = {
  sm: "modal-sm",
  md: "modal-md",
  lg: "modal-lg",
};

export default function Modal({
  isOpen,
  title,
  onClose,
  children,
  maxWidth = "md",
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div className="modal-backdrop fade show" style={{ zIndex: 1050 }}></div>
      <div 
        className="modal fade show d-block" 
        tabIndex={-1} 
        style={{ zIndex: 1055, overflowY: 'auto' }}
        onClick={onClose}
      >
        <div className={`modal-dialog modal-dialog-centered ${sizeClassMap[maxWidth]}`} onClick={e => e.stopPropagation()}>
          <div className="modal-content shadow border-0 rounded-4">
            <div className="modal-header border-bottom-0 pb-0">
              <h5 className="modal-title fw-bold text-dark">{title ?? "Dialog"}</h5>
              <button 
                type="button" 
                className="btn-close" 
                onClick={onClose} 
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body pt-4">
              {children}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
