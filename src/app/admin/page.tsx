import { Suspense } from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { Skeleton } from "@/components/ui/Skeleton";
import { requireAdmin } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { user } = await requireAdmin();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4FCFE] p-8">
          <Skeleton className="h-12 w-64" />
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-36 rounded-2xl" />
            ))}
          </div>
        </div>
      }
    >
      <AdminDashboard userEmail={user.email || "admin@huurbaken.nl"} />
    </Suspense>
  );
}
