"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { loginSchema } from "@/lib/validations";
import { z } from "zod";
import Button from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import { Eye, EyeOff, LogIn, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Błędny adres e-mail lub hasło.");
      } else if (result?.ok) {
        toast.success("Zalogowano pomyślnie!");
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      toast.error("Wystąpił błąd podczas logowania.");
    }
  };

  return (
    <div style={{
      minHeight: "100dvh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      position: "relative",
    }}>
      {/* Animated Background Blobs */}
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position: "absolute", top: "-20%", left: "-20%",
            width: 700, height: 700, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 70%)",
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 2.5 }}
          style={{
            position: "absolute", bottom: "-15%", right: "-15%",
            width: 600, height: 600, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)",
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 5 }}
          style={{
            position: "absolute", top: "60%", left: "40%",
            width: 300, height: 300, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(167,139,250,0.08) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
        className="z-content"
        style={{ width: "100%", maxWidth: 440 }}
      >
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45 }}
          style={{ display: "flex", justifyContent: "center", marginBottom: 40 }}
        >
          <Logo style={{ width: "100%", maxWidth: 280, height: "auto" }} />
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.45 }}
          className="glass-gradient"
          style={{ padding: "32px" }}
        >
          {/* Header */}
          <div style={{ marginBottom: 28, textAlign: "center" }}>
            <h1 style={{
              fontSize: "1.5rem", fontWeight: 800,
              letterSpacing: "-0.03em", marginBottom: 6,
            }}>
              Zaloguj się
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>
              Wpisz swoje dane aby kontynuować
            </p>
          </div>

          {/* Form */}
          <div
            onKeyDown={(e) => { if (e.key === "Enter") handleSubmit(onSubmit)(); }}
            style={{ display: "flex", flexDirection: "column", gap: 20 }}
          >
            {/* Email */}
            <div>
              <label style={{
                display: "block",
                fontSize: "0.8rem", fontWeight: 700,
                color: "var(--text-secondary)",
                marginBottom: 8,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}>
                Adres E-mail
              </label>
              <input
                type="email"
                id="login-email"
                placeholder="np. jan.kowalski@szkola.pl"
                {...register("email")}
                className={`input ${errors.email ? "error" : ""}`}
              />
              <AnimatePresence>
                {errors.email && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -4 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      color: "var(--danger)", fontSize: "0.8rem", marginTop: 6,
                    }}
                  >
                    <AlertCircle size={13} />
                    {errors.email.message}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Password */}
            <div>
              <label style={{
                display: "block",
                fontSize: "0.8rem", fontWeight: 700,
                color: "var(--text-secondary)",
                marginBottom: 8,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}>
                Hasło
              </label>
              <div style={{ position: "relative" }}>
                <input
                  id="login-password"
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  className={`input ${errors.password ? "error" : ""}`}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{ paddingRight: 46 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute", right: 14, top: "50%",
                    transform: "translateY(-50%)",
                    background: "none", border: "none",
                    cursor: "pointer",
                    color: "var(--text-muted)",
                    display: "flex",
                    transition: "color var(--transition)",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <AnimatePresence>
                {errors.password && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -4 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      color: "var(--danger)", fontSize: "0.8rem", marginTop: 6,
                    }}
                  >
                    <AlertCircle size={13} />
                    {errors.password.message}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Submit */}
            <Button
              id="login-submit"
              type="button"
              loading={isSubmitting}
              style={{ marginTop: 8, width: "100%", padding: "14px 24px", fontSize: "0.95rem" }}
              onClick={() => handleSubmit(onSubmit)()}
            >
              <LogIn size={18} />
              Zaloguj się
            </Button>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          style={{
            textAlign: "center",
            marginTop: 24,
            fontSize: "0.78rem",
            color: "var(--text-muted)",
          }}
        >
          EduCLI · Modern E-Dziennik Szkolny
        </motion.p>
      </motion.div>
    </div>
  );
}
