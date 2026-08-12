# 📚 EduCLI – Modern Autonomous School Diary (Monorepo + REST API + PostgreSQL)

**EduCLI** to zaawansowany, wydajny system dziennika elektronicznego oparty na architekturze **Monorepo** z całkowitym rozdzieleniem warstwy **Backend REST API** oraz **Frontend Client (Next.js)**. Warstwą przechowywania danych jest bezpieczna, transakcyjna baza danych **PostgreSQL 16**.

Aplikacja oferuje zestaw narzędzi dla uczniów, nauczycieli, wychowawców i administratorów, łącząc nowoczesny styl dark glassmorphism z neonowymi akcentami terminala CLI oraz dynamicznym silnikiem grywalizacji.

---

## 🏗️ Architektura Systemu (Monorepo `frontend/` & `backend/`)

Aplikacja została uporządkowana w czystą strukturę monorepo:

```text
┌──────────────────────────────────────┐       HTTP REST API (JSON + JWT)      ┌──────────────────────────────────────┐
│        Frontend (Next.js 16)         │ ────────────────────────────────────► │    Backend REST API (Node/Express)   │
│         Katalog: frontend/           │ ◄──────────────────────────────────── │         Katalog: backend/          │
│             Port: 3000               │                                       └──────────────────┬───────────────────┘
└──────────────────────────────────────┘                                                          │ Drizzle ORM (pg)
                                                                                                  ▼
                                                                                       ┌──────────────────────┐
                                                                                       │   PostgreSQL 16 DB   │
                                                                                       │     Port: 5432       │
                                                                                       └──────────────────────┘
```

1. **Backend REST API (`backend/`)**:
   - Dedykowany serwer **Node.js + Express + TypeScript + Drizzle ORM + PostgreSQL**.
   - Port: `4000` (konfigurowalny w `PORT`).
   - Autoryzacja **JWT** (`Authorization: Bearer <token>`).
   - Posiada skrypt inicjalizacji danych początkowych (`npm run seed`).

2. **Frontend Client (`frontend/`)**:
   - Aplikacja **Next.js 16 (React 19)** łącząca się z API poprzez klienta HTTP `apiClient.ts`.
   - Port: `3000`.

3. **Baza Danych PostgreSQL**:
   - Skalowalna, transakcyjna baza danych gwarantująca niezawodność przy dużej liczbie jednoczesnych użytkowników (uczniów, rodziców i nauczycieli).

---

## 🐳 Uruchomienie w Dockerze (PostgreSQL + Backend + Frontend)

Projekt zawiera pełny plik `docker-compose.yml` z kontenerami **PostgreSQL 16**, **Backend API** oraz **Frontend Client**.

### Uruchomienie jedną komendą:

```bash
docker compose up --build
```

Po uruchomieniu:
- **Frontend App**: [http://localhost:3000](http://localhost:3000)
- **Backend REST API**: [http://localhost:4000/api](http://localhost:4000/api)
- **Healthcheck API**: [http://localhost:4000/health](http://localhost:4000/health)
- **PostgreSQL**: `localhost:5432` (`POSTGRES_DB=educli_db`)

---

## 🚀 Uruchomienie Deweloperskie (Bez Dockera)

### 1. Wymagania wstępne
- **Node.js**: `v20.x` lub nowszy
- **PostgreSQL**: uruchomiona instancja PostgreSQL na porcie `5432`

### 2. Klonowanie i instalacja zależności

```bash
# Instalacja zależności w korzeniu oraz podkatalogach
npm install
cd backend && npm install && cd ../frontend && npm install && cd ..
```

### 3. Wgranie danych początkowych (Seed)

```bash
cd backend
npm run seed
cd ..
```

### 4. Uruchomienie obu aplikacji jednocześnie

```bash
npm run dev
```

Skrypt uruchamia równolegle:
- **[BACKEND]** Express REST API pod portem `4000`
- **[FRONTEND]** Next.js App pod portem `3000`

---

## 🔑 Konta Testowe

Domyślne konta (hasło dla wszystkich: `admin123`):

- **Uczeń**: `uczen@educli.local` / `admin123`
- **Nauczyciel**: `nauczyciel@educli.local` / `admin123`
- **Administrator**: `admin@educli.local` / `admin123`

---

## 🛠️ Przegląd Skryptów Monorepo

- `npm run dev` – Równoległe uruchomienie backendu (port 4000) i frontendu (port 3000).
- `npm run dev:backend` – Uruchomienie samego backendu REST API.
- `npm run dev:frontend` – Uruchomienie samego frontendu Next.js.
- `npm run build` – Kompilacja produkcyjna obu aplikacji.
- `docker compose up --build` – Pełne uruchomienie w kontenerach Docker (z bazą PostgreSQL).

---

## 📖 Dokumentacja dla Deweloperów

Szczegółowa dokumentacja techniczna, schemat bazy PostgreSQL oraz instrukcje znajdują się w pliku:
👉 **[DOCS.md](./DOCS.md)**

---

## 📝 Licencja

Projekt udostępniany na licencji **MIT**.
