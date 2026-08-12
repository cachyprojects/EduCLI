# 🛠️ EduCLI – Dokumentacja Deweloperska (Developer Docs)

Witaj w oficjalnej dokumentacji deweloperskiej projektu **EduCLI**. Niniejszy dokument zawiera opis nowej, czystej architektury **Monorepo** (`frontend/` oraz `backend/`), schematu bazy danych **PostgreSQL**, zintegrowanego silnika **REST API (JWT)** oraz wytycznych wdrożeniowych.

---

## 📐 1. Architektura Monorepo i REST API

Projekt EduCLI został podzielony na dwie niezależne aplikacje w jednym repozytorium (Monorepo):

```text
┌──────────────────────────────────────┐       HTTP REST API (JSON + JWT)      ┌──────────────────────────────────────┐
│       Frontend (Next.js 16)          │ ────────────────────────────────────► │    Backend REST API (Node/Express)   │
│         Katalog: frontend/           │ ◄──────────────────────────────────── │         Katalog: backend/          │
│             Port: 3000               │                                       └──────────────────┬───────────────────┘
└──────────────────────────────────────┘                                                          │ Drizzle ORM (pg)
                                                                                                  ▼
                                                                                       ┌──────────────────────┐
                                                                                       │   PostgreSQL 16 DB   │
                                                                                       │     Port: 5432       │
                                                                                       └──────────────────────┘
```

### Kluczowe założenia nowej architektury:
1. **Dedykowany Backend REST API (`backend/`)**:
   - Wybudowany w technologii **Node.js + Express + TypeScript + Drizzle ORM (PostgreSQL)**.
   - Posiada autoryzację tokenami **JWT** (`Authorization: Bearer <token>`).
   - Przygotowany na skalowanie dla wielu jednoczesnych użytkowników dzięki transakcyjnemu silnikowi PostgreSQL.

2. **Frontend Next.js Client (`frontend/`)**:
   - Wybudowany w **Next.js 16 (React 19)**.
   - Posiada uniwersalny moduł `apiClient.ts`, który obsługuje zapytania do backendu API pod adresem `NEXT_PUBLIC_API_URL`.

3. **Orkiestracja w Dockerze (`docker-compose.yml`)**:
   - Usługi `postgres` (baza danych), `backend` (serwer API) oraz `frontend` (interfejs użytkownika).

---

## 📁 2. Struktura Katalogów Projektu

```text
EduCLI/
├── backend/                    # Dedykowany serwer REST API
│   ├── src/
│   │   ├── db/                 # Schemat i połączenie z PostgreSQL (Drizzle ORM)
│   │   │   ├── index.ts        # Połączenie z pulą PostgreSQL (pg.Pool)
│   │   │   ├── schema.ts       # Definicje tabel Drizzle pgTable
│   │   │   └── seed.ts         # Skrypt wgrywania danych początkowych
│   │   ├── middleware/         # Middleware autoryzacyjny JWT (auth.ts)
│   │   ├── routes/             # Routery REST API (auth, grades, schedule, gamification, itp.)
│   │   └── server.ts           # Główny serwer Express.js
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/                   # Aplikacja Next.js Client
│   ├── public/                 # Pliki statyczne i ikony
│   ├── src/
│   │   ├── actions/            # Server Actions wywołujące REST API backendu
│   │   ├── app/                # Next.js App Router (Strony i układy)
│   │   ├── components/         # Komponenty UI klienta
│   │   ├── lib/                # apiClient.ts oraz narzędzia pomocnicze
│   │   └── store/              # Stan UI w Zustand
│   ├── Dockerfile
│   ├── next.config.ts
│   ├── package.json
│   └── tsconfig.json
├── docker-compose.yml          # Konfiguracja wielokontenerowa Docker Compose
├── package.json                # Skrypty zarządcze monorepo (npm run dev)
└── README.md
```

---

## 🗄️ 3. Schemat Bazy Danych PostgreSQL (`backend/src/db/schema.ts`)

Baza danych opiera się na **PostgreSQL** i jest zdefiniowana przy użyciu Drizzle ORM (`drizzle-orm/pg-core`):

### 👤 `users`
Tabela użytkowników (Uczniowie, Nauczyciele, Administratorzy).
- `id`: `serial` (PK)
- `email`: `text` (UNIQUE, notNull)
- `name`: `text` (notNull) – Imię i nazwisko
- `password`: `text` (notNull) – Hasło (bcryptjs)
- `role`: `text` (default: `"student"`)
- `classId`: `integer` (FK -> `classes.id`)
- `permissions`: `text` – JSON z uprawnieniami (np. `["EDIT_SCHEDULE"]`)
- `baseBehaviorPoints`: `integer` (default: 100)
- `initials`: `text`

### 🏫 `classes` & `groups`
- `classes`: Oddziały klasowe z odniesieniem do wychowawcy `supervisorId` (FK -> `users.id`).
- `groups`: Grupy lekcyjne.
- `groupStudents`: Uczniowie w grupach.

### 📚 `subjects` & `schedule` & `bellTimes`
- `subjects`: Przedmioty szkolne.
- `bellTimes`: Godziny trwania lekcji.
- `schedule`: Plan lekcji (`subjectId`, `classId`, `teacherId`, `dayOfWeek`, `lessonNumber`, `room`).

### 📝 `grade_columns` & `grades`
- `gradeColumns`: Rubryki ocen z wagami i kategoriami.
- `grades`: Wpisane oceny uczniów (`value`, `date`, `columnId`, `studentId`).

### 🏆 `user_achievements` & Grywalizacja
- `userAchievements`: Odblokowane odznaki użytkowników (`userId`, `achievementKey`, `unlockedAt`).

---

## 🚀 4. Skrypty i Uruchamianie

### Uruchomienie deweloperskie z Docker Compose:
```bash
docker compose up --build
```

### Uruchomienie bez Dockera:
```bash
# Instalacja zależności
npm install
cd backend && npm install && cd ../frontend && npm install && cd ..

# Inicjalizacja bazy PostgreSQL (seed)
cd backend && npm run seed && cd ..

# Uruchomienie środowiska deweloperskiego (Backend 4000 + Frontend 3000)
npm run dev
```

---

## 📝 5. Weryfikacja Typów

- **Backend**: `cd backend && npx tsc --noEmit`
- **Frontend**: `cd frontend && npx tsc --noEmit`
