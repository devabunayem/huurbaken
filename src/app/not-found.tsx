import Link from "next/link";
import { instrumentSerif, inter } from "@/lib/fonts";

export default function RootNotFound() {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#F4FCFE] px-6 text-[#03045E] antialiased">
        <div className="max-w-md text-center">
          <p className="font-body text-xs font-medium uppercase tracking-[0.14em] text-[#0077B6]">
            404
          </p>
          <h1 className="mt-3 font-heading text-4xl text-[#03045E] sm:text-5xl">
            Page not found
          </h1>
          <p className="mt-4 font-body text-base text-[#03045E]/75">
            The page you are looking for does not exist or has been moved.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/en"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#0077B6] px-6 py-3 font-body text-sm font-medium text-white transition-colors hover:bg-[#03045E]"
            >
              Back to home (EN)
            </Link>
            <Link
              href="/nl"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#03045E]/20 bg-white px-6 py-3 font-body text-sm font-medium text-[#03045E] transition-colors hover:border-[#0077B6]"
            >
              Terug naar home (NL)
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
