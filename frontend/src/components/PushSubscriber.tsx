"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { saveSubscription } from "@/actions/push";
import { toast } from "sonner";
import { Bell, BellOff, CheckCircle } from "lucide-react";
import Button from "./ui/Button";

export default function PushSubscriber() {
  const { data: session } = useSession();
  const [status, setStatus] = useState<"idle" | "subscribed" | "denied" | "loading">("idle");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!("Notification" in window) || !("serviceWorker" in navigator)) return;
    if (Notification.permission === "granted") setStatus("subscribed");
    if (Notification.permission === "denied") setStatus("denied");
  }, []);

  const subscribe = async () => {
    if (!session?.user) return;
    setStatus("loading");

    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus("denied");
        toast.error("Brak zgody na powiadomienia");
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

      if (!vapidKey) {
        toast.error("Brak klucza VAPID w zmiennych środowiskowych");
        setStatus("idle");
        return;
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey) as unknown as BufferSource,
      });

      const userId = parseInt((session.user as any).id ?? "0");
      await saveSubscription(userId, subscription.toJSON());

      setStatus("subscribed");
      toast.success("🔔 Powiadomienia push aktywowane!");
    } catch (err) {
      console.error("Push subscription error:", err);
      setStatus("idle");
      toast.error("Błąd aktywowania powiadomień");
    }
  };

  if (!mounted || !("Notification" in window) || !("serviceWorker" in navigator)) return null;

  return (
    <div>
      {status === "subscribed" ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--success)", fontSize: "0.85rem", fontWeight: 600 }}>
          <CheckCircle size={16} />
          Powiadomienia aktywne
        </div>
      ) : status === "denied" ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--danger)", fontSize: "0.85rem" }}>
          <BellOff size={16} />
          Powiadomienia zablokowane w ustawieniach
        </div>
      ) : (
        <Button size="sm" variant="ghost" onClick={subscribe} loading={status === "loading"}>
          <Bell size={15} />
          Aktywuj powiadomienia push
        </Button>
      )}
    </div>
  );
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return new Uint8Array([...rawData].map((c) => c.charCodeAt(0)));
}
