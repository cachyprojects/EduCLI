"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "elevated" | "flat" | "gradient" | "ghost";
  size?: "xs" | "sm" | "md" | "lg";
  onClick?: () => void;
  hoverable?: boolean;
  delay?: number;
  style?: React.CSSProperties;
  title?: string;
  icon?: React.ElementType;
  id?: string;
}

export default function Card({
  children,
  className = "",
  variant = "default",
  size = "md",
  onClick,
  hoverable = false,
  delay = 0,
  style,
  id,
}: CardProps) {
  const padding = { xs: 12, sm: 16, md: 24, lg: 32 }[size];

  const baseClass = variant === "gradient" ? "glass-gradient z-content" : "glass z-content";

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.38, delay, ease: [0.4, 0, 0.2, 1] }}
      whileHover={hoverable ? { y: -3, transition: { duration: 0.2 } } : undefined}
      onClick={onClick}
      className={`${baseClass} ${hoverable ? "card-hover cursor-pointer" : ""} ${className}`}
      style={{
        boxShadow: "var(--shadow-card)",
        padding,
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
}
