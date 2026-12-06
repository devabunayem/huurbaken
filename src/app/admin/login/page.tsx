import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminSession } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session && session.role === "admin") {
    redirect("/admin");
  }

  return (
    <main className="flex min-h-screen w-full bg-[#F4FCFE]">
      <div className="relative hidden w-[55%] overflow-hidden bg-twilight lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Image
          src="/images/hero.webp"
          alt="Dutch canal houses at twilight"
          fill
          priority
          sizes="55vw"
          className="object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-twilight/45" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-twilight/80 via-transparent to-twilight/40"
        />

        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 p-1.5 backdrop-blur-sm">
            <Image
              src="/brand/logo-white.svg"
              alt=""
              width={20}
              height={20}
              className="h-full w-full"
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

      <div className="flex w-full items-center justify-center px-6 py-12 lg:w-[45%]">
        <LoginForm
          demoCredentials={
            process.env.NODE_ENV === "development" &&
            process.env.ADMIN_EMAIL &&
            process.env.ADMIN_PASSWORD
              ? {
                  email: process.env.ADMIN_EMAIL,
                  password: process.env.ADMIN_PASSWORD,
                }
              : null
          }
        />
      </div>
    </main>
  );
}
