# 🤖 Zasady dla Asystentów AI w EduCLI

## 1. Wykonywanie commitów Git (CRITICAL)
- **Każda modyfikacja pliku lub dodanie nowej funkcji musi zostać natychmiast zwieńczona zatwierdzeniem zmian w systemie Git (`git commit`).**
- Format komunikatu commitu powinien być zgodny z **Conventional Commits**:
  - `feat(ui): ...` — nowa funkcja
  - `fix(auth): ...` — naprawa błędu
  - `style(cli): ...` — zmiany stylów / wyglądu
  - `docs(ideas): ...` — dokumentacja lub pomysły w `.ideas`
  - `refactor(nav): ...` — refaktoryzacja kodu
- Przykładowe komendy:
  ```bash
  git add .
  git commit -m "feat(cli): add interactive terminal overlay with commands"
  ```
- **Nigdy** nie pozostawiaj wprowadzonych zmian niezacommitowanych po zakończeniu zadania lub etapu prac.

## 2. Stylistyczne zasady projektu EduCLI
- EduCLI łączy najwyższej jakości szklany wygląd (glassmorphism) z surowym, nowoczesnym i neonowym stylem **CLI (Command Line Interface)**.
- Dbaj o monospaced akcenty (`Fira Code`, `JetBrains Mono`), znak zachęty (`user@educli:~$`), paski okien terminala (`● ● ● bash`) oraz responsywność.
