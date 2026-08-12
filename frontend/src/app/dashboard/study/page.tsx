import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import PeerStudyHub from "@/components/ui/PeerStudyHub";

export const metadata = {
  title: "Pokój Nauki - EduCLI",
};

export default async function StudyRoomPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  const userId = session.user?.id ? parseInt(session.user.id) : undefined;

  return (
    <div className="p-6 md:p-8 space-y-8 animate-fade-in pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Pokój Nauki
          </h1>
          <p className="text-slate-400 mt-2 font-mono text-sm">
            Ucz się wspólnie z innymi
          </p>
        </div>
      </div>
      
      <PeerStudyHub userId={userId} />
    </div>
  );
}
