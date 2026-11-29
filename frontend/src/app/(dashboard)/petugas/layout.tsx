"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuthUser } from "@/lib/auth";

export default function PetugasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const user = getAuthUser();
    if (!user) {
      router.replace("/login");
    } else if (user.role !== "petugas") {
      // Admin dan Owner dilarang input / akses gerbang transaksi
      if (user.role === "admin") {
        router.replace("/admin");
      } else {
        router.replace("/owner");
      }
    } else {
      setAuthorized(true);
    }
  }, [router]);

  if (!authorized) {
    return (
      <div className="flex items-center justify-center p-12 text-xs font-mono text-slate-400">
        Memvalidasi Hak Akses Petugas...
      </div>
    );
  }

  return <>{children}</>;
}
