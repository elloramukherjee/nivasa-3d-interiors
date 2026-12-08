import { redirect } from "next/navigation";
import { Dashboard } from "@/components/admin/Dashboard";
import { getAdminSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return <Dashboard email={session.email} />;
}
