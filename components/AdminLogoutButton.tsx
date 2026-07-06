"use client";

import { useRouter } from "next/navigation";

export default function AdminLogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="rounded-full border-2 border-navy-900/15 px-4 py-2 text-sm font-bold text-navy-900/70 transition-colors hover:bg-navy-900/5"
    >
      Sair
    </button>
  );
}
