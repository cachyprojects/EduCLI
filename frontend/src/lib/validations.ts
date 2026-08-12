import { z } from "zod";

export const gradeSchema = z.object({
  studentId: z.number().int().positive("Nieprawidłowy ID ucznia"),
  subjectId: z.number().int().positive("Nieprawidłowy ID przedmiotu"),
  value: z.number().min(1, "Ocena musi być co najmniej 1").max(6, "Ocena nie może być większa niż 6"),
  weight: z.number().int().min(1, "Waga musi być co najmniej 1"),
  category: z.string().min(1, "Kategoria jest wymagana"),
  date: z.string().datetime("Nieprawidłowy format daty"),
});

export const attendanceSchema = z.object({
  studentId: z.number().int().positive("Nieprawidłowy ID ucznia"),
  subjectId: z.number().int().positive("Nieprawidłowy ID przedmiotu"),
  status: z.enum(["obecnosc", "nieobecnosc", "spoznienie", "usprawiedliwienie", "zwolnienie"] as const, {
    error: "Nieprawidłowy status obecności",
  }),
  date: z.string().datetime("Nieprawidłowy format daty"),
});

export const loginSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
  password: z.string().min(1, "Hasło jest wymagane"),
});
