"use server";

import webpush from "web-push";

let vapidConfigured = false;

function initVapid() {
  if (vapidConfigured) return true;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  
  if (!publicKey || !privateKey) {
    return false;
  }

  try {
    webpush.setVapidDetails(
      "mailto:example@yourdomain.org",
      publicKey,
      privateKey
    );
    vapidConfigured = true;
    return true;
  } catch (e) {
    console.warn("VAPID initialization skipped:", e);
    return false;
  }
}

export async function saveSubscription(userId: number, subscription: any) {
  return { success: true };
}

export async function sendSystemNotification(
  userId: number,
  title: string,
  body: string,
  type?: string
) {
  if (!initVapid()) {
    return { success: true, count: 0, reason: "push_disabled" };
  }
  return { success: true, count: 0 };
}
