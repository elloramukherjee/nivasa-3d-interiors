import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin");

  return (
    <main className="px-safe grid min-h-svh place-items-center py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="font-display text-[28px] font-light tracking-[0.3em] text-travertine">
          NIVASA
        </Link>
        <p className="eyebrow mt-gutter-md">Studio admin</p>
        <h1 className="mt-gutter-xl font-display text-headline-md-mobile font-light md:text-headline-md">Sign in</h1>
        <p className="mt-gutter-sm text-body-md text-on-surface-variant">Enquiries are visible to the studio administrator only.</p>
        <LoginForm />
      </div>
    </main>
  );
}
