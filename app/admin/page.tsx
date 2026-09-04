import { isAdminAuthenticated } from "@/lib/adminAuth";
import { listRsvps } from "@/lib/rsvpStore";
import AdminLogin from "@/components/AdminLogin";
import AdminDashboard from "@/components/AdminDashboard";

export const metadata = {
  title: "Aniversário do Gael | 1º Aninho",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) {
    return <AdminLogin />;
  }

  const rsvps = await listRsvps();
  return <AdminDashboard initialRsvps={rsvps} />;
}
