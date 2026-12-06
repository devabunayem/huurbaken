import { MotionProvider } from "@/components/motion/MotionProvider";
import { AdminLeadsTable } from "@/components/sections/AdminLeadsTable";

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-heading text-3xl font-semibold text-twilight">Admin</h1>
      <MotionProvider>
        <AdminLeadsTable />
      </MotionProvider>
    </main>
  );
}
