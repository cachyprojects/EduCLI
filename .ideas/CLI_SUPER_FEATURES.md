# ⚡ Super Nowoczesne Funkcje CLI dla EduCLI (`.ideas/CLI_SUPER_FEATURES.md`)

Niniejszy dokument przedstawia pomysły na innowacyjne funkcje inspirowane interfejsem wiersza poleceń (CLI), środowiskami terminalowymi (Vim, Tmux, Zsh, Bash) oraz motywami cyberpunkowo-programistycznymi dla aplikacji **EduCLI**.

---

## 💻 1. Wbudowany Interaktywny Terminal Webowy (`Ctrl + ~`)

**Opis:**
Pełnoekranowa lub nakładkowa konsola (Terminal Shell Modal), którą użytkownik (uczeń lub nauczyciel) może w każdej chwili wywołać skrótem `Ctrl + ~` (lub przyciskiem `>_` w nagłówku).

**Dostępne Polecenia w Terminalu:**
- `edu help` — wyświetlenie listy dostępnych poleceń z podświetleniem składni.
- `edu grades [--subject=<nazwa>]` — szybki podgląd ocen w postaci tabeli tekstowej ASCII.
- `edu schedule [today|tomorrow]` — wygenerowanie planu lekcji bezpośrednio w konsoli.
- `edu ai ask "<pytanie>"` — zapytanie asystenta AI o wyjaśnienie tematu z lekcji lub pomoc w zadaniu domowym.
- `edu calc gpa` — automatyczny przelicznik średniej ważonej w terminalu.
- `edu theme [dark|light|matrix|cyber|crt]` — natychmiastowa zmiana motywu wizualnego.
- `cat homework.txt` — wyświetlenie listy zbliżających się zadań domowych.
- `whoami` — wyświetlenie bieżącego profilu użytkownika, roli oraz statusu sesji.
- `matrix` — uruchomienie efektu cyfrowego deszczu Matrixa w tle.
- `clear` — wyczyszczenie historii konsoli.

---

## 📼 2. Przełącznik Motywu Retro-CLI / CRT Scanlines & Neon Glow

**Opis:**
Dedykowany tryb wizualny inspirowany kineskopami CRT oraz konsolami retro/hakerskimi.
- **CRT Scanlines toggle:** Opcja włączenia przemyślanych, subtelnych linii skanowania CRT oraz imitacji zakrzywienia ekranu i powolnego odświeżania phosphor glow.
- **Matrix Rain Mode:** Tło z animowanymi spadającymi ciągami znaków kanji i liczb w soczystym kolorze zielonym `#00ff66`.
- **Cyberpunk Amber & Cyan Themes:** Palety kolorystyczne inspirowane klasycznymi terminalami VT100 (zielony, bursztynowy, turkusowy cyjan).

---

## ⌨️ 3. Vim-style Navigation & CLI Shell Hotkeys

**Opis:**
Rozbudowany system skrótów klawiszowych dla zaawansowanych użytkowników (Power Users):
- `j` / `k` — nawigacja w dół / w górę na listach ocen i lekcji.
- `g` + `h` — natychmiastowy powrót do strony głównej (Home).
- `g` + `g` — skok na samą górę strony.
- `Shift + G` — skok na dół strony.
- `:` — natychmiastowe otwarcie jednoliniowego promptu CLI do szybkiego wyszukiwania lub skoku na podstronę (np. `:grades`, `:settings`).

---

## 📊 4. Wyniki Ocen i Frekwencji w Stylu ASCII Art Charts

**Opis:**
Generowanie wykresów i statystyk za pomocą znaków blokowych Unicode/ASCII (`██████░░ 75%`, `▉▊▋▌▍▎▏`):
- Wykres postępu frekwencji renderowany znakami `█`.
- Rozkład ocen w formacie tekstowym:
  ```
  6 | ████ 4 (12%)
  5 | ██████████ 10 (30%)
  4 | ██████████████ 14 (42%)
  3 | ███ 3 (9%)
  2 | █ 1 (3%)
  1 | ░ 0 (0%)
  ```
- Opcja skopiowania raportu ocen w czystym formacie Markdown/Text gotowym do wklejenia na Discorda lub Slacka (`cat grades.md`).

---

## 📜 5. Własne Skrypty i Aliasy Użytkownika (`.edurc`)

**Opis:**
Umożliwienie użytkownikowi zdefiniowania w ustawieniach własnych aliasów CLI oraz skryptów filtrujących.
- Przykład: Alias `danger` = filtrowanie przedmiotów ze średnią poniżej 3.0.
- Przykład: Alias `today-hw` = pokazanie zadań domowych na jutro.
- System wykonuje zapisane polecenia bezpośrednio w nakładce terminalowej.

---

## 🤖 6. AI Study Assistant CLI (`edu ai`)

**Opis:**
Zintegrowanie asystenta sztucznej inteligencji, do którego dostęp jest możliwy z poziomu wiersza poleceń lub pływającego okna CLI:
- Zapytania dotyczące konkretnego sprawdzianu: `edu ai prep --subject=physics`.
- Automatyczne streszczanie uwag i wiadomości z dziennika.
- Generowanie propozycji planu nauki przed maratonem klasówek.

---

## ⏱️ 7. Tmux Status Bar w Nagłówku Aplikacji

**Opis:**
Pasek stanu inspirowany programem `tmux` umieszczony na samej górze lub dole ekranu:
- `[0] student@educli:~/dashboard | 🟢 ONLINE | ⏱️ Lekcja 4: Matematyka (za 12 min) | 🚀 Średnia: 4.85 | 14:03`
- Użytkownik ma pełen wgląd w kluczowe parametry systemu szkolnego bez konieczności przełączania kart.
