"use client";

import { useState } from "react";
import { m } from "framer-motion";
import { MOTION, useMotionProfile } from "@/lib/motion";

type LeadStatus = "new" | "contacted" | "closed";

interface AdminLeadRow {
  id: string;
  address: string;
  name: string;
  status: LeadStatus;
}

const initialRows: AdminLeadRow[] = [
  { id: "1", address: "Prinsengracht 12, Amsterdam", name: "Sample Lead", status: "new" },
];

const statusClasses: Record<LeadStatus, string> = {
  new: "bg-cyan-100 text-twilight",
  contacted: "bg-teal text-white",
  closed: "bg-twilight text-white",
};

export function AdminLeadsTable() {
  const [rows, setRows] = useState(initialRows);
  const { shouldReduceMotion } = useMotionProfile();

  function cycleStatus(id: string) {
    const order: LeadStatus[] = ["new", "contacted", "closed"];
    setRows((prev) =>
      prev.map((row) =>
        row.id === id
          ? {
              ...row,
              status: order[(order.indexOf(row.status) + 1) % order.length],
            }
          : row
      )
    );
  }

  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-twilight/10 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-twilight/10 bg-cyan-50 text-xs uppercase text-twilight/70">
          <tr>
            <th className="px-4 py-3">Address</th>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 20).map((row, idx) => (
            <m.tr
              key={row.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: 0.25,
                delay: shouldReduceMotion ? 0 : idx * 0.02,
                ease: MOTION.ease,
              }}
              className="border-b border-twilight/10 last:border-b-0"
            >
              <td className="px-4 py-3 text-twilight">{row.address}</td>
              <td className="px-4 py-3 text-twilight/80">{row.name}</td>
              <td className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => cycleStatus(row.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors duration-200 ${statusClasses[row.status]}`}
                >
                  {row.status}
                </button>
              </td>
            </m.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
