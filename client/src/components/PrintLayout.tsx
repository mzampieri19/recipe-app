import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function PrintLayout({
  title,
  backTo,
  children,
}: {
  title: string;
  backTo: string;
  children: ReactNode;
}) {
  return (
    <div className="page print-layout">
      <div className="print-layout__toolbar no-print">
        <Link to={backTo}>&larr; Back</Link>
        <button type="button" onClick={() => window.print()}>
          Print
        </button>
      </div>
      <h1>{title}</h1>
      {children}
    </div>
  );
}
