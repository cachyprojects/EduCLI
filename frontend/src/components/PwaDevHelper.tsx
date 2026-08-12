"use client";

import { useEffect } from "react";

export default function PwaDevHelper() {
  useEffect(() => {
    if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          for (let registration of registrations) {
            registration.unregister().then(() => {
              console.log("Service Worker unregistered in dev mode");
            });
          }
        });
      }
    }
  }, []);

  return null;
}
