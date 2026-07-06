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
      className="rounded-full border border-white/20 px-4 py-2 text-sm font-bold text-cream-100/80 transition-colors hover:bg-white/10"
    >
      Sair
    </button>
  );
}
