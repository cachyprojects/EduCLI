# 🚀 EduCLI – Instrukcja Uruchomienia i Testowania

## Wymagania

- **Node.js 22+** (zainstalowany przez `nvm`)
- **Przeglądarka:** Chrome (Android push), Safari (iOS push)

---

## Krok 1 – Konfiguracja zmiennych środowiskowych

Otwórz plik `.env.local` (w głównym katalogu projektu) i uzupełnij go:

```env
# Wygeneruj klucze: npx web-push generate-vapid-keys
NEXT_PUBLIC_VAPID_PUBLIC_KEY="WSTAW_KLUCZ_PUBLICZNY_VAPID"
VAPID_PRIVATE_KEY="WSTAW_KLUCZ_PRYWATNY_VAPID"

# Secret dla JWT sesji – ustaw dowolny długi losowy string
AUTH_SECRET="zmien-to-na-produkcji-na-dlugi-losowy-string"
```

### Generowanie kluczy VAPID:
```bash
source ~/.nvm/nvm.sh && nvm use 22
npx web-push generate-vapid-keys
```

---

## Krok 2 – Instalacja zależności

```bash
source ~/.nvm/nvm.sh && nvm use 22
npm install
```

---

## Krok 3 – Inicjalizacja bazy danych SQLite

Baza danych (`sqlite.db`) jest już zainicjowana z migracją. Możesz sprawdzić tabele:

```bash
node -e "const db = require('better-sqlite3')('sqlite.db'); console.log(db.prepare('SELECT name FROM sqlite_master WHERE type=\"table\"').all())"
```

### Dodanie testowych użytkowników (wymagane do logowania!)

```bash
node -e "
const db = require('better-sqlite3')('sqlite.db');
const bcrypt = require('bcryptjs');

const teacherPass = bcrypt.hashSync('haslo123', 10);
const studentPass = bcrypt.hashSync('haslo123', 10);

db.prepare('INSERT OR IGNORE INTO users (name, password, role) VALUES (?, ?, ?)').run('Jan Nauczyciel', teacherPass, 'teacher');
db.prepare('INSERT OR IGNORE INTO users (name, password, role) VALUES (?, ?, ?)').run('Anna Kowalska', studentPass, 'student');
db.prepare('INSERT OR IGNORE INTO users (name, password, role) VALUES (?, ?, ?)').run('Piotr Nowak', studentPass, 'student');

console.log('Użytkownicy dodani!');
console.log(db.prepare('SELECT id, name, role FROM users').all());
"
```

### Dodanie testowych przedmiotów:

```bash
node -e "
const db = require('better-sqlite3')('sqlite.db');
['Matematyka', 'Język Polski', 'Fizyka', 'Historia', 'Angielski'].forEach(name => {
  db.prepare('INSERT OR IGNORE INTO subjects (name, teacher_id) VALUES (?, ?)').run(name, 1);
});
console.log('Przedmioty dodane!');
"
```

---

## Krok 4 – Uruchomienie serwera deweloperskiego

```bash
source ~/.nvm/nvm.sh && nvm use 22
npm run dev
```

Aplikacja dostępna pod: **http://localhost:3000**

Zostaniesz przekierowany do **/login** → zaloguj się danymi:
- **Administrator:** `Test Admin` / `admin123` (pełne uprawnienia)
- **Nauczyciel:** `Jan Nauczyciel` / `haslo123`
- **Uczeń:** `Anna Kowalska` / `haslo123`

---

## Krok 5 – Testowanie funkcji

### Logowanie i Dashboard
1. Wejdź na http://localhost:3000
2. Zaloguj się jako nauczyciel
3. Sprawdź panel nauczyciela (widoczny tylko dla roli `teacher`)

### Dodawanie ocen i frekwencji
1. Zaloguj się jako `Jan Nauczyciel`
2. Przejdź do **Panel Nauczyciela**
3. Kliknij „Dodaj ocenę" przy uczniu
4. Wybierz przedmiot, wpisz ocenę 1–6 i kategorię
5. Zaloguj się jako uczeń – ocena powinna być widoczna w module Oceny

### Testowanie Web Push lokalnie (ngrok/tunnel)

> ⚠️ Web Push działa tylko przez HTTPS. Lokalnie użyj ngrok:

```bash
# Instalacja ngrok (jeśli brak)
npm install -g ngrok

# W osobnym terminalu – tunel do portu 3000
ngrok http 3000
```

Otwórz URL z ngrok w telefonie (np. `https://abc123.ngrok.io`), zaloguj się i przejdź do **Aplikacja** → kliknij **Aktywuj powiadomienia push**.

### Testowanie na iOS (Safari)
1. Otwórz ngrok URL w **Safari na iPhone/iPad**
2. Kliknij przycisk Udostępnij (⬆️) → **Dodaj do ekranu głównego**
3. Otwórz aplikację z ikony
4. Przejdź do strony **Aplikacja** → aktywuj push
5. Zaloguj się jako nauczyciel i wyślij testowe powiadomienie

### Testowanie na Android (Chrome)
1. Otwórz ngrok URL w **Chrome na Androidzie**
2. Kliknij baner instalacji lub menu ⋮ → **Zainstaluj aplikację**
3. Otwórz z ekranu domowego
4. Przejdź do **Aplikacja** → aktywuj push

---

## Struktura projektu (po implementacji)

```
EduCLI/
├── src/
│   ├── actions/           # Server Actions (backend API)
│   │   ├── grades.ts      # Oceny + średnie ważone
│   │   ├── attendance.ts  # Frekwencja
│   │   └── push.ts        # Web Push VAPID
│   ├── app/
│   │   ├── login/         # Strona logowania
│   │   └── dashboard/
│   │       ├── page.tsx           # Strona główna ucznia
│   │       ├── grades/page.tsx    # Moduł ocen
│   │       ├── attendance/page.tsx # Frekwencja
│   │       ├── teacher/page.tsx   # Panel nauczyciela (TYLKO teacher)
│   │       ├── teacher/push/page.tsx # Powiadomienia push
│   │       └── pwa/page.tsx       # Instrukcja instalacji PWA
│   ├── auth.ts            # Konfiguracja Auth.js (NextAuth)
│   ├── middleware.ts      # Ochrona tras
│   ├── components/
│   │   ├── DashboardNav.tsx       # Sidebar + mobile tab bar
│   │   ├── TeacherForms.tsx       # Formularze dla nauczyciela
│   │   ├── PushSubscriber.tsx     # Aktywacja push w przeglądarce
│   │   ├── PushNotificationsPanel.tsx # Panel wysyłania push
│   │   └── ui/                   # Button, Card, Badge, IconPlaceholder
│   ├── db/
│   │   ├── schema.ts      # Schemat bazy (Drizzle)
│   │   └── index.ts       # Połączenie SQLite
│   └── lib/
│       └── validations.ts # Schematy Zod
├── public/
│   ├── sw.js              # Service Worker (offline + push)
│   └── manifest.json      # PWA manifest
├── .env.local             # Zmienne środowiskowe (VAPID, AUTH_SECRET)
├── API_DOCS.md            # Dokumentacja API dla Claude'a
├── drizzle.config.ts      # Konfiguracja Drizzle ORM
└── sqlite.db              # Baza danych SQLite
```

---

## Rozwiązywanie problemów

| Problem | Rozwiązanie |
|---|---|
| `Cannot find module 'better-sqlite3'` | Uruchom `npm install` |
| Błąd autoryzacji VAPID | Wpisz prawidłowe klucze VAPID w `.env.local` |
| Push nie działa lokalnie | Użyj ngrok (wymagane HTTPS) |
| Nie ma użytkowników do logowania | Uruchom skrypt z Kroku 3 |
| iOS nie pokazuje banera push | Musisz **dodać do ekranu głównego** przed wyrażeniem zgody |
