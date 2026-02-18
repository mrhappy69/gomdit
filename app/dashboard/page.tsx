import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/adminAuth";
import DashboardClient from "./ui";

export default async function DashboardPage() {
  const ok = await requireAdmin();
  if (!ok) redirect("/dashboard/login");
  return <DashboardClient />;
}
