import { Skeleton } from "@/components/ui/Skeleton";

export default function SellLoading() {
  return (
    <section className="min-h-[calc(100vh-64px)] bg-gradient-to-b from-[#A8E0F4] via-[#DDF3FA] to-white py-16 sm:py-24">
      <div className="mx-auto max-w-[640px] px-5 sm:px-8">
        <div className="space-y-3 text-center">
          <Skeleton className="mx-auto h-3.5 w-24 bg-white/70" />
          <Skeleton className="mx-auto h-10 w-72 bg-white/70" />
          <Skeleton className="mx-auto h-4 w-80 bg-white/70" />
        </div>

        <div className="mt-8 space-y-8 rounded-2xl border border-twilight/10 bg-white p-6 shadow-sm sm:p-8">
          {[0, 1, 2, 3].map((section) => (
            <div
              key={section}
              className="space-y-4 border-t border-twilight/10 pt-6 first:border-t-0 first:pt-0"
            >
              <Skeleton className="h-6 w-48" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Skeleton className="h-11 w-full rounded-lg" />
                <Skeleton className="h-11 w-full rounded-lg" />
              </div>
              <Skeleton className="h-11 w-full rounded-lg" />
            </div>
          ))}
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
      </div>
    </section>
  );
}
