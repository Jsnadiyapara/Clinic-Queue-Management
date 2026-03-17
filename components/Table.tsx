"use client";

import { useMemo, useState } from "react";

interface Column<T> {
  key: keyof T | string;
  label: string;
  render?: (row: T) => React.ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  emptyMessage?: string;
  pageSize?: number;
}

export default function Table<T extends { id?: string | number }>({
  columns,
  data,
  emptyMessage = "No data found",
  pageSize = 10,
}: TableProps<T>) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, page, pageSize]);

  const startIndex = data.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIndex = Math.min(page * pageSize, data.length);

  return (
    <div className="card medical-card overflow-hidden border-0">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0 text-sm">
          <thead className="table-light">
            <tr>
              {columns.map((col) => (
                <th key={String(col.key)} className="text-muted fw-bold">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-5 text-muted">
                  <div className="d-flex flex-column align-items-center gap-3">
                    <span className="fs-1">📭</span>
                    <span className="fw-semibold">{emptyMessage}</span>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr key={row.id ?? idx}>
                  {columns.map((col) => (
                    <td key={String(col.key)}>
                      {col.render
                        ? col.render(row)
                        : String((row as Record<string, unknown>)[col.key as string] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data.length > 0 && (
        <div className="card-footer bg-light border-top d-flex flex-column flex-sm-row align-items-center justify-content-between p-3 gap-3">
          <span className="text-muted small">
            Showing <strong className="text-dark">{startIndex}</strong> to <strong className="text-dark">{endIndex}</strong> of <strong className="text-dark">{data.length}</strong>
          </span>
          <div className="d-flex align-items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="btn btn-sm btn-outline-secondary"
            >
              Previous
            </button>
            <span className="small text-muted px-2 border-start border-end">Page {page} / {totalPages}</span>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="btn btn-sm btn-outline-secondary"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
