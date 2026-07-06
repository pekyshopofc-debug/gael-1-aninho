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
      className="rounded-full border-2 border-white/25 bg-white/5 px-4 py-1.5 text-xs font-bold text-white/80 backdrop-blur-sm transition-colors hover:bg-white/15 sm:text-sm"
    >
      Sair
    </button>
  );
}
