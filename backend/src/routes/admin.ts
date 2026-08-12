import { Router, Response } from "express";
import { db } from "../db/index.js";
import { users, classes, subjects, schedule, grades, gradeColumns, remarks, attendance, behaviorEvaluations } from "../db/schema.js";
import { eq, and, inArray, notInArray } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";
import bcrypt from "bcryptjs";

const router = Router();

router.get("/stats", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień administratora" });
      return;
    }

    const allUsers = await db.select().from(users);
    const allClasses = await db.select().from(classes);
    const allSubjects = await db.select().from(subjects);

    res.json({
      totalUsers: allUsers.length,
      totalStudents: allUsers.filter((u: any) => u.role === "student").length,
      totalTeachers: allUsers.filter((u: any) => u.role === "teacher").length,
      totalClasses: allClasses.length,
      totalSubjects: allSubjects.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania statystyk admina" });
  }
});

router.post("/seed-demo", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin" && req.user?.role !== "teacher") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const passHash = bcrypt.hashSync("admin123", 10);
    const dateNow = new Date().toISOString();

    // 1. Ensure Classes 1A, 2B, 3C exist
    let class1 = (await db.select().from(classes).where(eq(classes.name, "1A")))[0];
    if (!class1) {
      class1 = (await db.insert(classes).values({ name: "1A" }).returning())[0];
    }
    let class2 = (await db.select().from(classes).where(eq(classes.name, "2B")))[0];
    if (!class2) {
      class2 = (await db.insert(classes).values({ name: "2B" }).returning())[0];
    }
    let class3 = (await db.select().from(classes).where(eq(classes.name, "3C")))[0];
    if (!class3) {
      class3 = (await db.insert(classes).values({ name: "3C" }).returning())[0];
    }

    // 2. Ensure Full Subject List exists
    const fullSubjectList = [
      "Matematyka", "Język Polski", "Język Angielski", "Język Niemiecki",
      "Fizyka", "Chemia", "Biologia", "Geografia", "Historia", "WOS",
      "Informatyka", "EDB", "Wychowanie Fizyczne", "Religia", "Muzyka", "Plastyka"
    ];
    const subMap: Record<string, number> = {};
    for (const name of fullSubjectList) {
      const existing = (await db.select().from(subjects).where(eq(subjects.name, name)))[0];
      if (existing) {
        subMap[name] = existing.id;
      } else {
        const ins = (await db.insert(subjects).values({ name }).returning())[0];
        subMap[name] = ins.id;
      }
    }

    // 3. Add Fake Teachers
    const fakeTeachersData = [
      { name: "Anna Kowalczyk", email: "anna.kowalczyk@educli.local", role: "teacher", initials: "AK" },
      { name: "Marek Lewandowski", email: "marek.lewandowski@educli.local", role: "teacher", initials: "ML" },
      { name: "Elżbieta Szymańska", email: "elzbieta.szymanska@educli.local", role: "teacher", initials: "ES" },
      { name: "Grzegorz Wójcik", email: "grzegorz.wojcik@educli.local", role: "teacher", initials: "GW" },
      { name: "Dorota Zielińska", email: "dorota.zielinska@educli.local", role: "teacher", initials: "DZ" },
      { name: "Robert Kaczmarek", email: "robert.kaczmarek@educli.local", role: "teacher", initials: "RK" },
      { name: "Agnieszka Dąbrowska", email: "agnieszka.dabrowska@educli.local", role: "teacher", initials: "AD" },
    ];
    const teacherIds: number[] = [];
    const mainTeacher = (await db.select().from(users).where(eq(users.email, "nauczyciel@educli.local")))[0];
    if (mainTeacher) teacherIds.push(mainTeacher.id);

    for (const t of fakeTeachersData) {
      const existing = (await db.select().from(users).where(eq(users.email, t.email)))[0];
      if (existing) {
        teacherIds.push(existing.id);
      } else {
        const ins = (await db.insert(users).values({ ...t, password: passHash }).returning())[0];
        teacherIds.push(ins.id);
      }
    }

    // Assign Class 1A supervisor
    if (teacherIds[0]) {
      await db.update(classes).set({ supervisorId: teacherIds[0] }).where(eq(classes.id, class1.id));
    }

    // 4. Add 32 Students Per Class (Class 1A, 2B, 3C)
    const polishFirstNamesMale = ["Adam", "Piotr", "Michał", "Tomasz", "Jan", "Krzysztof", "Mateusz", "Paweł", "Jakub", "Szymon", "Kacper", "Filip", "Mikołaj", "Wojciech", "Igor", "Dawid"];
    const polishFirstNamesFemale = ["Ewa", "Katarzyna", "Anna", "Zofia", "Magdalena", "Karolina", "Aleksandra", "Natalia", "Julia", "Wiktoria", "Oliwia", "Maja", "Alicja", "Amelia", "Hanna", "Patrycja"];
    const polishLastNames = ["Kowalski", "Nowak", "Wiśniewski", "Wójcik", "Kamiński", "Zieliński", "Szymański", "Dąbrowski", "Kozłowski", "Jankowski", "Mazur", "Wojciechowski", "Kwiatkowski", "Krawczyk", "Kaczmarek", "Piotrowski"];

    const generateClassStudents = (classId: number, prefix: string, count: number) => {
      const list: Array<{ name: string; email: string; role: string; classId: number; initials: string }> = [];
      for (let i = 1; i <= count; i++) {
        const isMale = i % 2 === 1;
        const fn = isMale ? polishFirstNamesMale[(i - 1) % polishFirstNamesMale.length] : polishFirstNamesFemale[(i - 1) % polishFirstNamesFemale.length];
        const ln = polishLastNames[(i - 1) % polishLastNames.length] + (isMale ? "" : "a");
        const email = `${fn.toLowerCase()}.${ln.toLowerCase()}.${prefix}${i}@educli.local`.replace(/ł/g, "l").replace(/ą/g, "a").replace(/ę/g, "e").replace(/ó/g, "o").replace(/ś/g, "s").replace(/ć/g, "c").replace(/ż/g, "z").replace(/ź/g, "z").replace(/ń/g, "n");
        list.push({
          name: `${fn} ${ln}`,
          email,
          role: "student",
          classId,
          initials: `${fn[0]}${ln[0]}`,
        });
      }
      return list;
    };

    // Ensure uczen@educli.local is in Class 1A
    await db.update(users).set({ classId: class1.id }).where(eq(users.email, "uczen@educli.local"));

    const class1Students = generateClassStudents(class1.id, "c1", 31); // 31 + uczen@educli = 32
    const class2Students = generateClassStudents(class2.id, "c2", 32);
    const class3Students = generateClassStudents(class3.id, "c3", 32);

    const allNewStudents = [...class1Students, ...class2Students, ...class3Students];
    for (const s of allNewStudents) {
      const existing = (await db.select().from(users).where(eq(users.email, s.email)))[0];
      if (!existing) {
        await db.insert(users).values({ ...s, password: passHash });
      }
    }

    // Fetch all students in Class 1A for grade generation
    const c1StudentsDB = await db.select().from(users).where(eq(users.classId, class1.id));

    // 5. Build Full Timetable (Lessons 1-7 Mon-Fri for Class 1A, 2B, 3C)
    const subKeys = Object.keys(subMap);
    const scheduleEntries: Array<{ classId: number; subjectId: number; teacherId: number; dayOfWeek: number; lessonNumber: number; room: string }> = [];

    // Class 1A full schedule
    const c1SchedulePattern: Record<number, string[]> = {
      1: ["Matematyka", "Język Polski", "Język Angielski", "Fizyka", "Informatyka", "Historia", "Wychowanie Fizyczne"],
      2: ["Język Polski", "Matematyka", "Chemia", "Biologia", "Język Niemiecki", "WOS", "Wychowanie Fizyczne"],
      3: ["Geografia", "Matematyka", "Język Polski", "Religia", "Historia", "EDB", "Informatyka"],
      4: ["Język Angielski", "Fizyka", "Matematyka", "Język Polski", "Chemia", "Biologia", "Muzyka"],
      5: ["Matematyka", "Język Angielski", "Język Polski", "Historia", "Geografia", "Plastyka", "Wychowanie Fizyczne"],
    };

    for (let day = 1; day <= 5; day++) {
      const daySubs = c1SchedulePattern[day] || [];
      daySubs.forEach((subName, idx) => {
        const subId = subMap[subName];
        if (subId) {
          const teacherId = teacherIds[idx % teacherIds.length] || teacherIds[0] || 2;
          scheduleEntries.push({
            classId: class1.id,
            subjectId: subId,
            teacherId,
            dayOfWeek: day,
            lessonNumber: idx + 1,
            room: `${101 + idx}`,
          });
        }
      });
    }

    // Class 2B full schedule
    const c2SchedulePattern: Record<number, string[]> = {
      1: ["Język Polski", "Matematyka", "Fizyka", "Historia", "Język Angielski", "Geografia", "WF"],
      2: ["Matematyka", "Język Angielski", "Chemia", "Biologia", "Język Polski", "Informatyka", "WOS"],
      3: ["Fizyka", "Język Polski", "Matematyka", "Język Niemiecki", "Historia", "Religia", "Plastyka"],
      4: ["Chemia", "Matematyka", "Język Polski", "Biologia", "Język Angielski", "EDB", "Muzyka"],
      5: ["Informatyka", "Historia", "Język Polski", "Matematyka", "Geografia", "WF", "WF"],
    };

    for (let day = 1; day <= 5; day++) {
      const daySubs = c2SchedulePattern[day] || [];
      daySubs.forEach((subName, idx) => {
        const subId = subMap[subName];
        if (subId) {
          const teacherId = teacherIds[(idx + 1) % teacherIds.length] || teacherIds[0] || 2;
          scheduleEntries.push({
            classId: class2.id,
            subjectId: subId,
            teacherId,
            dayOfWeek: day,
            lessonNumber: idx + 1,
            room: `${201 + idx}`,
          });
        }
      });
    }

    for (const entry of scheduleEntries) {
      const existing = await db.select().from(schedule).where(and(
        eq(schedule.classId, entry.classId),
        eq(schedule.dayOfWeek, entry.dayOfWeek),
        eq(schedule.lessonNumber, entry.lessonNumber)
      ));
      if (existing.length === 0) {
        await db.insert(schedule).values(entry);
      }
    }

    // 6. Seed Grade Columns & Grades (Strict Grade Type per Column)
    // Column 1: Oceny Tradycyjne z +/-
    const colTrad = (await db.insert(gradeColumns).values({
      subjectId: subMap["Matematyka"],
      classId: class1.id,
      name: "Sprawdzian – Funkcje i Równania",
      weight: 3,
      date: dateNow,
      category: "sprawdzian",
    }).returning())[0];

    const tradValues = ["5", "4+", "3-", "5-", "4", "2+", "6", "1", "5", "4", "3+", "4+"];
    for (let i = 0; i < c1StudentsDB.length; i++) {
      const val = tradValues[i % tradValues.length];
      await db.insert(grades).values({
        studentId: c1StudentsDB[i].id,
        columnId: colTrad.id,
        value: val,
        date: dateNow,
      });
    }

    // Column 2: Oceny Procentowe
    const colPerc = (await db.insert(gradeColumns).values({
      subjectId: subMap["Matematyka"],
      classId: class1.id,
      name: "Kartkówka – Procenty i Ułamki",
      weight: 2,
      date: dateNow,
      category: "kartkowka",
    }).returning())[0];

    const percValues = ["95%", "82%", "76%", "100%", "64%", "50%", "88%", "92%", "70%", "45%"];
    for (let i = 0; i < c1StudentsDB.length; i++) {
      const val = percValues[i % percValues.length];
      await db.insert(grades).values({
        studentId: c1StudentsDB[i].id,
        columnId: colPerc.id,
        value: val,
        date: dateNow,
      });
    }

    // Column 3: Plusy i Minusy
    const colPlusMinus = (await db.insert(gradeColumns).values({
      subjectId: subMap["Matematyka"],
      classId: class1.id,
      name: "Aktywność przy tablicy",
      weight: 1,
      date: dateNow,
      category: "aktywnosc",
    }).returning())[0];

    const plusValues = ["+", "++", "-", "+-", "+", "++", "-", "+"];
    for (let i = 0; i < c1StudentsDB.length; i++) {
      const val = plusValues[i % plusValues.length];
      await db.insert(grades).values({
        studentId: c1StudentsDB[i].id,
        columnId: colPlusMinus.id,
        value: val,
        date: dateNow,
      });
    }

    // Column 4: Oceny Klasyfikacyjne Śródroczne z Polskiego
    const colSrodProp = (await db.insert(gradeColumns).values({
      subjectId: subMap["Język Polski"],
      classId: class1.id,
      name: "Ocena Śródroczna Proponowana",
      weight: 1,
      date: dateNow,
      category: "srodroczna_prop",
    }).returning())[0];

    const srodPropVals = ["5", "4", "6", "3", "5-", "4+", "5"];
    for (let i = 0; i < c1StudentsDB.length; i++) {
      await db.insert(grades).values({
        studentId: c1StudentsDB[i].id,
        columnId: colSrodProp.id,
        value: srodPropVals[i % srodPropVals.length],
        date: dateNow,
      });
    }

    const colSrodFinal = (await db.insert(gradeColumns).values({
      subjectId: subMap["Język Polski"],
      classId: class1.id,
      name: "Ocena Śródroczna Ostateczna",
      weight: 1,
      date: dateNow,
      category: "srodroczna",
    }).returning())[0];

    for (let i = 0; i < c1StudentsDB.length; i++) {
      await db.insert(grades).values({
        studentId: c1StudentsDB[i].id,
        columnId: colSrodFinal.id,
        value: srodPropVals[i % srodPropVals.length],
        date: dateNow,
      });
    }

    res.json({
      success: true,
      message: `Wygenerowano 3 klasy, 16 przedmiotów, 7 nauczycieli, po 32 uczniów w klasie, pełne plany lekcji 1-7 oraz rubryki z ocenami (tradycyjnymi, procentowymi i +/-).`,
    });
  } catch (error: any) {
    console.error("Error seeding demo:", error);
    res.status(500).json({ error: "Błąd generowania rozszerzonych danych demo" });
  }
});

router.post("/clear-demo", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin" && req.user?.role !== "teacher") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    // Core accounts to preserve
    const coreEmails = ["admin@educli.local", "nauczyciel@educli.local", "uczen@educli.local"];

    // Delete dependent tables first to respect foreign key constraints
    await db.delete(grades);
    await db.delete(behaviorEvaluations);
    await db.delete(attendance);
    await db.delete(remarks);
    await db.delete(gradeColumns);
    await db.delete(schedule);

    // Delete non-core users
    await db.delete(users).where(notInArray(users.email, coreEmails));

    // Reset uczen@educli.local classId to 1 if class 1 exists
    const class1 = (await db.select().from(classes).where(eq(classes.name, "1A")))[0];
    if (class1) {
      await db.update(users).set({ classId: class1.id }).where(eq(users.email, "uczen@educli.local"));
    }

    res.json({ success: true, message: "Wyczyszczono wszystkie dane demo. Baza danych jest gotowa w stanie czystym." });
  } catch (error: any) {
    console.error("Error clearing demo:", error);
    res.status(500).json({ error: "Błąd czyszczenia danych demo" });
  }
});

export default router;
