import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { instrumentSerif, inter } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Admin | Huurbaken",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F4FCFE] font-body text-twilight">
        <MotionProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              className:
                "font-body border border-twilight/10 bg-white text-twilight shadow-md",
            }}
          />
        </MotionProvider>
      </body>
    </html>
  );
}
