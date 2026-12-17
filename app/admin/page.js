import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminOverview, requireAdmin } from "@/lib/admin";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const metadata = { title: "Admin | NutriHerd" };

// Sirf ADMIN_EMAILS wale users ke liye. Logged-out -> /login, non-admin -> 403 page.
export default async function AdminPage() {
  const { user, status } = await requireAdmin();

  if (status === 401) {
    redirect("/login");
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <p className="text-4xl font-black text-red-600">403</p>
          <h1 className="mt-2 text-xl font-bold text-stone-900">Admin access only</h1>
          <p className="mt-2 text-sm text-stone-600">
            This page is only for NutriHerd admins. Your account does not have admin access.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-block rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const data = await getAdminOverview();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <AdminDashboardClient data={data} adminEmail={user.email} />
    </div>
  );
}
