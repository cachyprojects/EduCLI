/**
 * Utility: parseGradeValue
 * Parsuje wartość oceny (tekst) do liczby na potrzeby obliczania średniej.
 * Obsługuje: 1-6±, procenty (85%), punkty (15/20), nazwy opisowe (bdb, db...).
 * Można importować zarówno z komponentów klienckich jak i server components.
 */

export function parseGradeValue(val: string): number | null {
  if (!val) return null;
  const v = val.trim();

  // Standard 1-6 with optional +/-
  const stdMatch = v.match(/^([1-6])([+-])?$/);
  if (stdMatch) {
    let n = parseInt(stdMatch[1]);
    if (stdMatch[2] === "+") n += 0.5;
    if (stdMatch[2] === "-") n -= 0.25;
    return n;
  }

  // Percentage: 85% → (85/100)*6
  const pctMatch = v.match(/^(\d+(?:\.\d+)?)%$/);
  if (pctMatch) return (parseFloat(pctMatch[1]) / 100) * 6;

  // Points: 15/20 → (15/20)*6
  const ptMatch = v.match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (ptMatch) {
    const denom = parseFloat(ptMatch[2]);
    if (denom === 0) return null;
    return (parseFloat(ptMatch[1]) / denom) * 6;
  }

  // Descriptive grades (Polish)
  const descMap: Record<string, number> = {
    celujacy: 6, cel: 6,
    bdb: 5, "bardzo dobry": 5, "bardzo dobra": 5,
    db: 4, dobry: 4, dobra: 4,
    dst: 3, dostateczny: 3, dostateczna: 3,
    dop: 2, dopuszczajacy: 2, dopuszczajaca: 2,
    ndst: 1, niedostateczny: 1, niedostateczna: 1,
  };
  const lower = v.toLowerCase();
  if (descMap[lower] !== undefined) return descMap[lower];

  return null;
}
