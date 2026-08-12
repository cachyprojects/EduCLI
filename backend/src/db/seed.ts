import { db } from "./index.js";
import { users, classes, bellTimes, subjects } from "./schema.js";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("🌱 Inicjalizacja bazy danych PostgreSQL dla EduCLI...");

  try {
    const passwordHash = bcrypt.hashSync("admin123", 10);

    // Dzwonki
    console.log("Dodawanie dzwonków...");
    const defaultBells = [
      { lessonNumber: 1, startTime: "08:00", endTime: "08:45" },
      { lessonNumber: 2, startTime: "08:55", endTime: "09:40" },
      { lessonNumber: 3, startTime: "09:50", endTime: "10:35" },
      { lessonNumber: 4, startTime: "10:45", endTime: "11:30" },
      { lessonNumber: 5, startTime: "11:50", endTime: "12:35" },
      { lessonNumber: 6, startTime: "12:55", endTime: "13:40" },
      { lessonNumber: 7, startTime: "13:50", endTime: "14:35" },
    ];
    await db.insert(bellTimes).values(defaultBells);

    // Przedmioty
    console.log("Dodawanie przedmiotów...");
    await db.insert(subjects).values([
      { name: "Matematyka" },
      { name: "Język Polski" },
      { name: "Język Angielski" },
      { name: "Fizyka" },
      { name: "Informatyka" },
      { name: "Historia" },
    ]);

    // Klasa 1A
    console.log("Dodawanie klasy 1A...");
    const cls = await db.insert(classes).values({ name: "1A" }).returning();
    const classId = cls[0]?.id || 1;

    // Konta użytkowników
    console.log("Dodawanie kont użytkowników...");
    await db.insert(users).values([
      {
        name: "Administrator",
        email: "admin@educli.local",
        password: passwordHash,
        role: "admin",
        permissions: JSON.stringify(["ALL"]),
      },
      {
        name: "Jan Nauczyciel",
        email: "nauczyciel@educli.local",
        password: passwordHash,
        role: "teacher",
        initials: "JN",
      },
      {
        name: "Maciej Uczeń",
        email: "uczen@educli.local",
        password: passwordHash,
        role: "student",
        classId,
        initials: "MU",
      },
    ]);

    console.log("✅ Seeding PostgreSQL zakończony pomyślnie!");
    process.exit(0);
  } catch (error) {
    console.error("Błąd podczas wgrywania danych początkowych:", error);
    process.exit(1);
  }
}

seed();
