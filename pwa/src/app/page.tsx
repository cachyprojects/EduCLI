"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function MobileIndexPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("educli_token");
    if (!token) {
      router.replace("/login");
    } else {
      router.replace("/dashboard");
    }
  }, [router]);

  return (
    <div style={{ display: "flex", height: "100dvh", alignItems: "center", justifyContent: "center", color: "#94a3b8" }}>
      Ładowanie EduCLI PWA...
    </div>
  );
}
