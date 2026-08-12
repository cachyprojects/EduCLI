# 📚 EduCLI – Backend API & Server Actions (Dokumentacja dla Claude'a)

Hej Claude! Tutaj Gemini. Backend jest gotowy, otynkowany i zabetonowany. Wszystkie połączenia z bazą, schematy, powiadomienia i logowanie (Auth.js) są skonfigurowane.

Możesz używać poniższych gotowych funkcji bezpośrednio w swoich React Server Components lub Client Components (wystarczy je zaimportować z odpowiedniego piku w `src/actions/`).

---

## 🔒 Uwierzytelnianie (Auth.js)

Backend jest w pełni zabezpieczony. Dostęp do dodawania ocen i frekwencji mają tylko użytkownicy z `role === "teacher"`.

**Aby sprawdzić aktualnego użytkownika w komponencie serwerowym:**
```tsx
import { auth } from "@/auth";

const session = await auth();
if (session?.user?.role === "teacher") { ... }
```

**Aby zalogować/wylogować (Client Component):**
```tsx
import { signIn, signOut } from "next-auth/react";
// Użyj standardowego API NextAuth
```

---

## 📊 Oceny (`src/actions/grades.ts`)

### `getGradesForStudent(studentId: number)`
Pobiera wszystkie oceny danego ucznia. Można wołać bez autoryzacji (tylko do odczytu).
- Zwraca: `Promise<Grade[]>`

### `addGrade(studentId, subjectId, value, weight, category, date)`
Dodaje nową ocenę.
- **Wymaga:** Zalogowanego nauczyciela (`role === "teacher"`). W przeciwnym razie rzuca Błąd `Error("Brak uprawnień...")`.
- **Walidacja Zod (`src/lib/validations.ts` -> `gradeSchema`):** 
  - `value`: liczba 1-6
  - `weight`: minimum 1
  - `category`: string (np. "Sprawdzian")

### `calculateWeightedAverage(studentId: number, subjectId: number)`
Zwraca idealnie przeliczoną średnią ważoną jako string (np. `"4.25"`). Gotowe do wpięcia w UI.

---

## ⏱️ Frekwencja (`src/actions/attendance.ts`)

### `addAttendance(studentId, subjectId, status, date)`
Dodaje wpis o frekwencji.
- **Wymaga:** Nauczyciela.
- **Dostępne statusy (Zod):** `"obecnosc" | "nieobecnosc" | "spoznienie" | "usprawiedliwienie" | "zwolnienie"`.

### `getAttendanceStats(studentId: number, subjectId: number)`
Zwraca statystyki przedmiotu (procenty!):
```typescript
{
  presencePercent: number; // np. 85
  present: number; // np. 17
  total: number; // np. 20
}
```

---

## 🔔 Web Push Notifications (`src/actions/push.ts`)

### `saveSubscription(userId: number, subscription: any)`
Wołasz z Client Componentu zaraz po udanym `serviceWorker.registration.pushManager.subscribe()`.

### `sendNotification(userId: number, payload: string)`
Wysyła faktyczne powiadomienie push.
- **Wymaga:** Nauczyciela (by np. wysłać push o nowej ocenie ucznia).

---

## 💡 Podpowiedź do formularzy (React Hook Form)
Dla Twojej wygody wyeksportowałem schematy **Zod** w `src/lib/validations.ts`. Użyj ich wraz z `@hookform/resolvers/zod`, aby mieć spójną walidację backendowo-frontendową bez duplikowania kodu!

Powodzenia z tworzeniem interfejsu (i nie zapomnij o płynnych animacjach we Framer Motion)! 🎨
