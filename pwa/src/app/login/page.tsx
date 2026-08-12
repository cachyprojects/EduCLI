"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { toast } from "sonner";
import { LogIn, Smartphone, Lock, Mail, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";

export default function MobileLoginPage() {
  const [email, setEmail] = useState("admin@educli.local");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Wpisz email i hasło.");
      return;
    }

    setLoading(true);
    try {
      const data = await apiClient("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (data.token) {
        localStorage.setItem("educli_token", data.token);
        localStorage.setItem("educli_user", JSON.stringify(data.user));
        toast.success(`Zalogowano jako ${data.user.name}`);
        router.push("/dashboard");
      }
    } catch (err: any) {
      toast.error(err.message || "Błąd logowania.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "32px 20px",
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
        style={{ padding: 28 }}
      >
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              boxShadow: "0 10px 24px rgba(99, 102, 241, 0.4)",
            }}
          >
            <Smartphone size={28} color="#fff" />
          </div>

          <h1 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#f8fafc" }}>
            EduCLI Mobile PWA
          </h1>
          <p style={{ fontSize: "0.84rem", color: "#94a3b8", marginTop: 4 }}>
            Zaloguj się do mobilnego dziennika
          </p>
        </div>

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
              Adres E-mail
            </label>
            <div style={{ position: "relative" }}>
              <Mail size={18} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-mobile"
                style={{ paddingLeft: 42 }}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
              Hasło
            </label>
            <div style={{ position: "relative" }}>
              <Lock size={18} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-mobile"
                style={{ paddingLeft: 42, paddingRight: 42 }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#64748b", cursor: "pointer" }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-mobile" disabled={loading} style={{ marginTop: 8 }}>
            <LogIn size={18} />
            {loading ? "Logowanie..." : "Zaloguj się"}
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: "center", fontSize: "0.75rem", color: "#64748b" }}>
          Konto testowe: admin@educli.local / admin123
        </div>
      </motion.div>
    </div>
  );
}
