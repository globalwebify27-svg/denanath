"use client";

import { useState } from "react";
import { RefreshCw, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SyncDepartmentsButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSync = async () => {
    if (!confirm("Are you sure you want to sync specialties from the DMH AHIS API? This will link existing departments and import any new specialties.")) {
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/admin/sync-departments", { method: "POST" });
      const data = await res.json();

      if (res.ok && data.success) {
        alert(data.message);
        router.refresh();
      } else {
        alert("Sync failed: " + (data.error || "Unknown error"));
      }
    } catch (err: any) {
      alert("Error syncing departments: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSync}
      disabled={loading}
      className="flex items-center gap-2 bg-white text-[#007a87] border-2 border-[#007a87] px-6 py-3.5 rounded-xl hover:bg-[#007a87] hover:text-white hover:shadow-[0_8px_20px_rgba(0,122,135,0.2)] font-bold transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed text-[14px]"
      title="Fetch and sync the latest specialties from DMH AHIS API"
    >
      {loading ? (
        <Loader2 size={18} strokeWidth={2.5} className="animate-spin" />
      ) : (
        <RefreshCw size={18} strokeWidth={2.5} />
      )}
      {loading ? "Syncing Specialties..." : "Sync Specialties (AHIS)"}
    </button>
  );
}
