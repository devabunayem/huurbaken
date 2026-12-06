import { Skeleton } from "@/components/ui/Skeleton";

export default function LocaleLoading() {
  return (
    <div className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        {/* Hero / header skeleton */}
        <div className="mx-auto max-w-[680px] space-y-4 text-center">
          <Skeleton className="mx-auto h-3.5 w-36" />
          <Skeleton className="mx-auto h-12 w-4/5 sm:h-14" />
          <Skeleton className="mx-auto h-4 w-3/4" />
          <div className="flex justify-center gap-3 pt-2">
            <Skeleton className="h-11 w-40 rounded-lg" />
            <Skeleton className="h-11 w-32 rounded-lg" />
          </div>
        </div>

        {/* Visual / content block skeleton */}
        <Skeleton className="mt-12 h-[320px] w-full rounded-2xl sm:h-[420px]" />

        {/* 3-column card grid skeleton */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="space-y-3 rounded-2xl border border-twilight/10 p-5"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-xl" />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
