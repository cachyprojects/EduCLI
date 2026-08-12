"use client";

import { useRef, useState } from "react";
import { Upload, User, Loader2 } from "lucide-react";
import { uploadAvatar } from "@/actions/avatar";
import { toast } from "sonner";
import Image from "next/image";

export default function AvatarUploader({ currentAvatar, userName }: { currentAvatar?: string | null, userName: string }) {
  const [avatar, setAvatar] = useState(currentAvatar);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Wybierz plik graficzny (JPG/PNG)");
      return;
    }

    setUploading(true);
    try {
      const img = document.createElement("img");
      const url = URL.createObjectURL(file);
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
      });

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      
      const MAX_SIZE = 200;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_SIZE) {
          height *= MAX_SIZE / width;
          width = MAX_SIZE;
        }
      } else {
        if (height > MAX_SIZE) {
          width *= MAX_SIZE / height;
          height = MAX_SIZE;
        }
      }

      canvas.width = width;
      canvas.height = height;
      ctx?.drawImage(img, 0, 0, width, height);

      const base64 = canvas.toDataURL("image/jpeg", 0.85);
      
      await uploadAvatar(base64);
      setAvatar(base64);
      toast.success("Zaktualizowano zdjęcie profilowe");
    } catch (err) {
      toast.error("Wystąpił błąd podczas przetwarzania zdjęcia");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{
        width: 64, height: 64, borderRadius: "50%", background: "var(--overlay-light)",
        border: "1px solid var(--border-strong)", overflow: "hidden", display: "flex",
        alignItems: "center", justifyContent: "center", position: "relative"
      }}>
        {avatar ? (
          <Image src={avatar} alt={userName} fill style={{ objectFit: "cover" }} />
        ) : (
          <User size={32} color="var(--text-muted)" />
        )}
        {uploading && (
          <div style={{
            position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <Loader2 size={24} color="#fff" style={{ animation: "spin 1s linear infinite" }} />
          </div>
        )}
      </div>
      <div>
        <input 
          type="file" 
          accept="image/*" 
          ref={fileInputRef} 
          style={{ display: "none" }} 
          onChange={handleFileChange}
        />
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          style={{
            background: "var(--overlay-light)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
            padding: "8px 16px",
            borderRadius: "var(--radius-sm)",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: "0.85rem",
            display: "flex", alignItems: "center", gap: 8
          }}
        >
          <Upload size={16} /> Zmień zdjęcie
        </button>
      </div>
    </div>
  );
}
