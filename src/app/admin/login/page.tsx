import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLoginPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user && user.app_metadata?.role === "admin") {
      redirect("/admin");
    }
  }

  return (
    <main className="flex min-h-screen w-full bg-[#F4FCFE]">
      {/* Left 55% atmospheric panel on desktop */}
      <div className="relative hidden w-[55%] overflow-hidden bg-twilight lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Image
          src="/images/hero.webp"
          alt="Dutch canal houses at twilight"
          fill
          priority
          sizes="55vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-twilight/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-twilight/80 via-transparent to-twilight/40"
        />

        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 p-1.5 backdrop-blur-sm">
            <Image
              src="/brand/favicon.svg"
              alt=""
              width={20}
              height={20}
              className="h-full w-full brightness-0 invert"
            />
          </span>
          <span className="font-heading text-2xl tracking-tight text-white">
            Huurbaken
          </span>
        </div>

        <p className="relative z-10 max-w-md font-heading text-4xl leading-[1.12] text-white">
          A light{" "}
          <span className="italic text-cyan-100">in every window.</span>
        </p>
      </div>

      {/* Right 45% centered login card */}
      <div className="flex w-full items-center justify-center px-6 py-12 lg:w-[45%]">
        <LoginForm />
      </div>
    </main>
  );
}
