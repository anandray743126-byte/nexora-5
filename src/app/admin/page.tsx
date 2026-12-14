import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/admin");
  }

  const user = await db.findUserById(session.userId);
  if (!user || user.role !== "admin") {
    redirect("/dashboard");
  }

  return <AdminDashboardClient adminName={user.name} adminEmail={user.email} />;
}
