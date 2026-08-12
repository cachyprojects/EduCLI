# 💡 EduCLI — Backlog Pomysłów i Ulepszeń

> Plik generowany: 2026-08-07  
> Aktualizuj w miarę postępu prac.  
> Status: `[ ]` do zrobienia · `[/]` w trakcie · `[x]` ukończone

---

## ✅ Już Zrealizowane

- [x] **📈 Trend Ocen w Czasie**
- [x] **📊 Rozkład Ocen**
- [x] **🎯 System Celów (Goals)**
- [x] **🔥 GitHub-style Activity Heatmap**
- [x] **⏱️ Odliczanie do Dzwonka (Live Countdown)**
- [x] **📝 Skróty Klawiszowe (Keyboard Shortcuts)**
- [x] **🛡️ Walidacja Wejść przez Zod w Server Actions**
- [x] **📦 Docker + docker-compose**
- [x] **📣 Tablica Ogłoszeń Klasy**
- [x] **Keyboard navigation w GlobalSearch** (↑↓ Enter Esc) + grupowanie + footer hint
- [x] **Notification Bell** w sidebarie — badge, dropdown, wiadomości + sprawdziany
- [x] **Radar Chart** (SVG) średnich przedmiotów na dashboardzie
- [x] **Animowane liczniki** (count-up) na kartach statystyk
- [x] **Sortowanie ocen** (Śr.↓ / Śr.↑ / Liczba / Alfabetycznie) w GradesClient
- [x] **Kalkulator "Co jeśli?"** na stronie Ocen — wybór oceny/wagi, podgląd zmiany średniej
- [x] **Unikalne kolory avatarów** — hash username → HSL, 2-literowe inicjały
- [x] **loading.tsx** dopasowany do layoutu dashboardu (Hero + Today + Stats + Radar)
- [x] **Aktywna lekcja w Today Card** — zielony badge "Teraz: X · do Y", niebieski "Następna: Z o W"

---

## 🔴 Wysoki Priorytet (duży efekt UX, stosunkowo szybkie)

### ~~1. 📈 Trend Ocen w Czasie — Wykres Liniowy~~
**Opis:** Strona `/dashboard/grades` lub nowa `/dashboard/stats` pokazuje wykres liniowy jak zmieniała się średnia ważona ucznia w czasie (oś X = daty wystawiania ocen, oś Y = bieżąca średnia). Dla każdego przedmiotu osobna linia, albo jedna ogólna.  
**Dlaczego ważne:** Uczeń widzi czy się poprawia. Nauczyciel widzi trendy w klasie.  
**Technologia:** Recharts `<LineChart>` — już zainstalowany!  
**Trudność:** ⭐⭐⭐ (3h — agregacja danych + komponent kliencki)  
**Dane dostępne:** `grades.date`, `gradeColumns.weight` — wszystko jest.

---

### ~~2. 📊 Rozkład Ocen — Bar Chart / Donut~~
**Opis:** Wizualizacja ile razy uczeń dostał 1, 2, 3, 4, 5, 6 (ogółem i per przedmiot). Donut chart pokazuje proporcje. Pasek „Najlepsza kategoria: Kartkówki (4.8 śr.)" i „Najtrudniejsza: Sprawdziany (3.1 śr.)".  
**Dlaczego ważne:** Uczeń rozumie gdzie ma problemy (nie tylko jaka średnia).  
**Technologia:** Recharts `<PieChart>` + `<BarChart>`  
**Trudność:** ⭐⭐ (2h)

---

### ~~3. 🎯 System Celów (Goals)~~
**Opis:** Uczeń może ustawić cel dla przedmiotu: "Chcę 4.5 z Matematyki". Dashboard pokazuje progress bar `Aktualna: 3.8 → Cel: 4.5` oraz ile ocen/jakiej wartości potrzebuje do celu (integracja z kalkulatorem "Co jeśli?"). Wymaga nowej tabeli `goals (userId, subjectId, targetAvg, deadline?)`.  
**Dlaczego ważne:** Motywacja, gamifikacja nauki.  
**Trudność:** ⭐⭐⭐⭐ (5–6h — schemat DB + migracja + UI + logika)

---

### ~~4. 🔥 GitHub-style Activity Heatmap~~
**Opis:** Siatka 12×7 (ostatnie 3 miesiące) gdzie kolor komórki = intensywność aktywności (nowe oceny + nieobecności + zadania w danym dniu). Kliknięcie na dzień pokazuje tooltip z detalami. Wizualnie bardzo efektowne, inspirowane GitHub contribution graph.  
**Technologia:** SVG lub `<div>` grid z CSS grid-template  
**Trudność:** ⭐⭐⭐ (3–4h)  
**Dane dostępne:** `grades.date`, `attendance.date`, `homework.dateAssigned`

---

### ~~5. ⏱️ Odliczanie do Dzwonka (Live Countdown)~~
**Opis:** Client component z `setInterval` który co sekundę odlicza `MM:SS` do końca aktualnej lekcji lub do początku następnej. Wyświetlane w Today Card lub jako stały element w headerze.  
**Dlaczego ważne:** README wspomina tę funkcję jako planowaną, warto ją dokończyć.  
**Trudność:** ⭐⭐ (2h — useEffect + setInterval + bell_times)

---

### 6. 📱 Floating Action Button (FAB) na Mobile
**Opis:** Na urządzeniach mobilnych (< 768px) pływający przycisk `+` w prawym dolnym rogu który otwiera modal z szybkimi akcjami: „Wyślij wiadomość", „Sprawdź plan", „Zobacz zadania". Inspirowane Material Design.  
**Trudność:** ⭐⭐ (2h — client component + CSS fixed positioning)

---

## 🟡 Średni Priorytet (wartościowe, ale wymagają więcej czasu)

### 7. 📅 Pełny Widok Kalendarza Miesięcznego
**Opis:** Nowa zakładka lub widget — klasyczny kalendarz miesięczny (7 kolumn × ~5 wierszy) gdzie zaznaczone są: sprawdziany (czerwony), zadania domowe (niebieski), dni wolne (szary), zastępstwa (pomarańczowy). Kliknięcie na dzień otwiera panel boczny ze szczegółami.  
**Technologia:** Można użyć `CalendarView.tsx` który już istnieje jako baza.  
**Trudność:** ⭐⭐⭐⭐ (6–8h)

---

### 8. 🔍 Rozszerzone Wyszukiwanie w GlobalSearch
**Opis:** GlobalSearch (Ctrl+K) aktualnie szuka tylko po nazwach modułów. Rozszerzyć o: nazwy przedmiotów, treści wiadomości (ostatnie 10), nazwiska nauczycieli, tytuły sprawdzianów. Wymaga debounce + server action zwracającej wyniki.  
**Trudność:** ⭐⭐⭐ (3–4h — debounce + server action + grupowanie wyników)

---

### 9. 🌙 Tryb "Skupienia" (Focus Mode)
**Opis:** Przycisk w prawym górnym rogu chowa sidebar i rozszerza content na pełną szerokość. Stan trzymany w localStorage. Przydatne przy przeglądaniu planu lekcji na wąskim ekranie.  
**Trudność:** ⭐⭐ (1.5h — Zustand/localStorage + CSS)

---

### 10. 💬 Real-time Indykator Nowych Wiadomości
**Opis:** Strona wiadomości polling co 30s (lub Server-Sent Events) i jeśli pojawiły się nowe — pojawia się toast (`sonner` już zainstalowany) „Masz nową wiadomość od X". Badge w dzwonku aktualizuje się bez przeładowania.  
**Trudność:** ⭐⭐⭐ (3h — polling/SSE + toast integration)

---

### 11. 🖨️ Polepszony Eksport PDF Ocen
**Opis:** Aktualnie `window.print()` drukuje całą stronę. Lepsza wersja: dedykowany `/api/grades/pdf` endpoint który generuje elegancki PDF z logo EduCLI, tabelą ocen per przedmiot, podpisem i datą. Biblioteka `jsPDF` lub `@react-pdf/renderer`.  
**Trudność:** ⭐⭐⭐⭐ (4–5h)

---

### 12. 🎨 Personalizacja Akcentu Kolorystycznego
**Opis:** W Ustawieniach uczeń może wybrać kolor akcentu spośród presetów (np. Indigo, Emerald, Rose, Amber, Sky). Kolor zapisany w `userSettings`. CSS variables podmieniane dynamicznie przez ThemeProvider.  
**Trudność:** ⭐⭐⭐ (3–4h — ThemeProvider rozszerzony + userSettings + CSS vars)

---

### 13. 🔔 Centrum Powiadomień — Pełna Historia
**Opis:** Nowa strona `/dashboard/notifications` z historią wszystkich push notyfikacji (oceny, nieobecności, sprawdziany, wiadomości) posortowanych od najnowszych. Każda wpis oznaczalny jako przeczytany. Wymaga nowej tabeli `notifications` w DB.  
**Trudność:** ⭐⭐⭐⭐ (5h — schemat + tabela + UI)

---

### ~~14. 📝 Skróty Klawiszowe (Keyboard Shortcuts)~~
**Opis:** Panel skrótów klawiszowych (modal `?`):
- `G` → Oceny
- `S` → Plan
- `M` → Wiadomości
- `A` → Frekwencja
- `Ctrl+K` → Szukaj  

Hint w stopce przy każdej stronie. Skróty rejestrowane globalnie.  
**Trudność:** ⭐⭐ (2h — useEffect + keydown handler + modal pomocy)

---

### 15. 📐 Widok Tabelaryczny Ocen (Tabela Szkolna)
**Opis:** Alternatywny widok ocen — klasyczna tabela jak w prawdziwym dzienniku: kolumny = kolumny ocen, wiersze = przedmioty. Komórka = ocena (kliknięcie = tooltip). Toggle `Karty / Tabela` w headerze strony.  
**Trudność:** ⭐⭐⭐ (3h — dodatkowy widok + CSS scroll tabeli)

---

## 🟢 Niski Priorytet (polish, nice-to-have)

### 16. 🎉 Animacje Confetti przy Dobrej Ocenie
**Opis:** Gdy nauczyciel wystawi 5 lub 6 i uczniowi przyjdzie push notyfikacja, albo gdy uczeń odwiedzi stronę ocen i zobaczy nową ocenę ≥ 5 — małe confetti `canvas-confetti` przez 2 sekundy. Toast z confetti.  
**Trudność:** ⭐ (1h — biblioteka canvas-confetti)

---

### 17. 🖼️ Miniatura Profilu (Upload Avatara)
**Opis:** Uczeń i nauczyciel mogą załadować zdjęcie profilowe (max 500KB, WebP/JPEG). Zdjęcie przechowywane w `public/avatars/` lub base64 w DB (dla małych plików). Zastępuje generowany avatar inicjałowy.  
**Trudność:** ⭐⭐⭐ (3h — file input + resize + zapis + serving)

---

### 18. 🌐 Internacjonalizacja (i18n) — PL/EN
**Opis:** Wszystkie teksty UI przez `next-intl` lub podobne. Domyślny język: polski. Opcja przełączenia na angielski w Ustawieniach. Przydatne dla uczniów z innych krajów.  
**Trudność:** ⭐⭐⭐⭐⭐ (10h+ — wszystkie stringi, routing, locale detection)

---

### 19. 📶 Tryb Offline (Service Worker Cache)
**Opis:** Rozszerzyć `sw.js` o cache-first strategy dla statycznych zasobów i stale-while-revalidate dla danych dashboardu. Uczeń może przeglądać oceny i plan bez połączenia z siecią.  
**Trudność:** ⭐⭐⭐⭐ (4–6h — workbox lub ręczny SW)

---

### 20. 🎓 Widok "Koniec Semestru" — Symulator Oceny Końcowej
**Opis:** Specjalny tryb w kalkulatorze "Co jeśli?" — uczeń wpisuje jaką ocenę semestralną chce dostać (1–6), a system oblicza ile i jakich ocen musi jeszcze zdobyć żeby na nią zasłużyć (uwzględniając wagi). Algorytm może sugerować optymalne kombinacje.  
**Trudność:** ⭐⭐⭐⭐ (4h — algorytm optymalizacji + UI)

---

### 21. 🗣️ Komentarze do Ocen od Nauczyciela
**Opis:** Przy wstawianiu oceny nauczyciel może dodać krótki komentarz (np. "Za mało przykładów w pracy"). Komentarz widoczny dla ucznia jako tooltip nad oceną. Wymaga nowej kolumny `grades.comment text`.  
**Trudność:** ⭐⭐ (2h — kolumna DB + UI dodawania + tooltip)

---

### 22. 📊 Panel Statystyk dla Nauczyciela
**Opis:** W `/dashboard/teacher` — sekcja analityki klasy: średnia klasy per przedmiot, histogram ocen, lista uczniów posortowanych od najlepszej do najgorszej średniej, wykres trendu klasy. Pomaga nauczycielowi identyfikować uczniów wymagających pomocy.  
**Trudność:** ⭐⭐⭐⭐ (5–6h)

---

### 23. 🔐 Dwuskładnikowa Weryfikacja (2FA) via Email
**Opis:** Opcjonalna 2FA — po zalogowaniu `nodemailer` wysyła 6-cyfrowy kod OTP na maila. Kod ważny 10 minut. Opcja włączenia/wyłączenia w Ustawieniach. `bcryptjs` i `crypto` już dostępne.  
**Trudność:** ⭐⭐⭐⭐ (5h — OTP logic + tabela tymczasowych tokenów + email)

---

### 24. 🧪 Testy Jednostkowe (Vitest/Jest)
**Opis:** Pokrycie testami krytycznych funkcji: `parseGradeValue`, `calculateWeightedAverage`, `avatarColorsFromName`, `getNavNotifications`. Setup Vitest w projekcie, CI via GitHub Actions.  
**Trudność:** ⭐⭐⭐ (3h — setup + podstawowe testy)

---

### 25. ♿ Dostępność (A11y) — WCAG 2.1 AA
**Opis:** Audyt i naprawa: `aria-label` na ikonach, focus ring widoczny na kartach, kontrast kolorów (sprawdzony przez axe-core), nawigacja tylko klawiaturą po całej aplikacji. Screen reader friendly.  
**Trudność:** ⭐⭐⭐ (3–5h — audyt + poprawki + testy)

---

## 🗄️ Techniczne / Architektoniczne

### 26. 🗃️ Migracja SQLite → PostgreSQL (Supabase/Neon)
**Opis:** Schema przygotowana dla obu dialektów. Migracja do Postgres umożliwia: real-time subscriptions, lepszą wydajność przy wielu userach, deploying na Vercel/Railway. Drizzle zmiana w config + provider.  
**Trudność:** ⭐⭐⭐ (3h — config + dump danych + test)

---

### ~~27. 🛡️ Walidacja Wejść przez Zod w Server Actions~~
**Opis:** Wszystkie server actions (`addGrade`, `addAttendance`, `sendMessage` itp.) powinny parsować wejście przez `zod` przed dostępem do bazy. Ochrona przed niepoprawnymi danymi i injection. Zod już zainstalowany!  
**Trudność:** ⭐⭐ (2h — dodać schematy do każdej akcji)

---

### 28. 🚦 Rate Limiting na API
**Opis:** Endpointy `/api/push` i `/api/auth` bez rate limitera to zaproszenie do nadużyć. Implementacja przez `@upstash/ratelimit` (Redis) lub prymitywny in-memory Map z TTL dla developerskiego użytku.  
**Trudność:** ⭐⭐⭐ (3h)

---

### 29. 📋 Audit Log — Historia Zmian
**Opis:** Tabela `audit_log (id, userId, action, target, oldValue, newValue, timestamp)` zapisuje zmiany: kto kiedy dodał/zmienił ocenę, kto zmienił frekwencję, kto wysłał wiadomość. Admin może przeglądać log.  
**Trudność:** ⭐⭐⭐ (3h — tabela + middleware w akcjach + UI admina)

---

### ~~30. 📦 Docker + docker-compose~~
**Opis:** Konteneryzacja aplikacji + bazy (PostgreSQL container). `docker-compose.yml` z serwisami: `app` (Next.js) + `db` (Postgres) + opcjonalnie `redis` (cache). Ułatwia wdrożenie na własnym serwerze.  
**Trudność:** ⭐⭐⭐ (3h — Dockerfile + compose + env handling)

---

## 💎 Funkcje Unikalne (Wyróżniki vs. Inne Dzienniki)

### 31. 🤖 AI Asystent Nauki
**Opis:** Integracja z Gemini API. Uczeń może zapytać: "Mam jutro sprawdzian z Matematyki, o czym powtórzyć?" — AI patrzy na historię ocen i odpowiada spersonalizowaną radą. Albo "Dlaczego moja średnia z Fizyki jest niska?" — analiza trendów.  
**Technologia:** Google Gemini API (flash model, tani)  
**Trudność:** ⭐⭐⭐⭐ (5–6h — API integration + streaming response + UI)

---

### 32. 📸 Skaner Ocen z Aparatu (OCR)
**Opis:** Uczeń robi zdjęcie kartki z ocenami (np. sprawdzian papierowy) → OCR wyciąga liczby → automatycznie propozycja dodania do dziennika. Technologia: Tesseract.js (offline) lub Google Vision API.  
**Trudność:** ⭐⭐⭐⭐⭐ (8h+ — ML pipeline + UI + walidacja)

---

### ~~33. 📣 Tablica Ogłoszeń Klasy~~
**Opis:** Nauczyciel może publikować ogłoszenia dla całej klasy (wycieczka, zmiana sali, itp.). Ogłoszenia widoczne na dashboardzie ucznia przez X dni. Nowa tabela `announcements`. Push notification dla uczniów.  
**Trudność:** ⭐⭐⭐ (3–4h)

---

### 34. 🏆 Ranking Klasy (opt-in)
**Opis:** Opcjonalny ranking uczniów w klasie po średniej — uczeń może włączyć/wyłączyć udział. Widoczna pozycja „Jesteś #5 w klasie z 4.2". Motywacja przez gamifikację, ale z poszanowaniem prywatności.  
**Trudność:** ⭐⭐⭐ (3h — opt-in settings + query ranking + UI)

---

### 35. 🎵 Dźwięki Interfejsu (Sound FX)
**Opis:** Subtelne dźwięki: klik przy nawigacji, "ping" przy nowej wiadomości, "chime" przy dobrej ocenie. Opcja wyłączenia w Ustawieniach. Pliki `.wav`/`.mp3` < 50KB każdy przez Web Audio API.  
**Trudność:** ⭐ (1h — Audio constructor + hook useSound)

---

## 🗺️ Sugerowana Kolejność Implementacji

| Priorytet | Feature | Nakład | Efekt WOW |
|-----------|---------|--------|-----------|
| 1 | Odliczanie do dzwonka (live) | 2h | ⭐⭐⭐ |
| 2 | Trend ocen — wykres liniowy | 3h | ⭐⭐⭐⭐ |
| 3 | Rozkład ocen — donut chart | 2h | ⭐⭐⭐ |
| 4 | Activity Heatmap | 4h | ⭐⭐⭐⭐⭐ |
| 5 | Skróty klawiszowe + panel `?` | 2h | ⭐⭐ |
| 6 | Zod walidacja w akcjach | 2h | (bezpieczeństwo) |
| 7 | System celów | 6h | ⭐⭐⭐⭐ |
| 8 | Tablica ogłoszeń | 4h | ⭐⭐⭐ |
| 9 | AI Asystent | 6h | ⭐⭐⭐⭐⭐ |
| 10 | Docker + Postgres | 3h | (deployment) |
