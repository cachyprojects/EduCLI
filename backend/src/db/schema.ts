import { pgTable, text, integer, serial } from "drizzle-orm/pg-core";

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  supervisorId: integer("supervisor_id").references((): any => users.id),
});

export const groups = pgTable("groups", {
  id: serial("id").primaryKey(),
  classId: integer("class_id").references(() => classes.id).notNull(),
  name: text("name").notNull(),
});

export const groupStudents = pgTable("group_students", {
  groupId: integer("group_id").references(() => groups.id).notNull(),
  studentId: integer("student_id").references(() => users.id).notNull(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  password: text("password").notNull(),
  role: text("role").default("student").notNull(),
  classId: integer("class_id").references((): any => classes.id),
  permissions: text("permissions"),
  baseBehaviorPoints: integer("base_behavior_points").default(100),
  initials: text("initials"),
  avatarBase64: text("avatar_base64"),
});

export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
});

export const gradeColumns = pgTable("grade_columns", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").references(() => subjects.id).notNull(),
  classId: integer("class_id").references(() => classes.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  weight: integer("weight").notNull().default(1),
  date: text("date").notNull(),
  category: text("category").default("inne"),
});

export const grades = pgTable("grades", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => users.id).notNull(),
  columnId: integer("column_id").references(() => gradeColumns.id).notNull(),
  value: text("value").notNull(),
  date: text("date").notNull(),
});

export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => users.id).notNull(),
  subjectId: integer("subject_id").references(() => subjects.id).notNull(),
  status: text("status").notNull(),
  date: text("date").notNull(),
});

export const bellTimes = pgTable("bell_times", {
  id: serial("id").primaryKey(),
  lessonNumber: integer("lesson_number").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
});

export const holidays = pgTable("holidays", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  name: text("name").notNull(),
});

export const schedule = pgTable("schedule", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").references(() => subjects.id).notNull(),
  classId: integer("class_id").references(() => classes.id).notNull(),
  teacherId: integer("teacher_id").references(() => users.id).notNull(),
  groupId: integer("group_id").references(() => groups.id),
  dayOfWeek: integer("day_of_week").notNull(),
  lessonNumber: integer("lesson_number").notNull(),
  room: text("room"),
  topic: text("topic"),
});

export const scheduleChanges = pgTable("schedule_changes", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  scheduleId: integer("schedule_id").references(() => schedule.id).notNull(),
  type: text("type").notNull(),
  newTeacherId: integer("new_teacher_id").references(() => users.id),
  newRoom: text("new_room"),
  comment: text("comment"),
  newLessonNumber: integer("new_lesson_number"),
});

export const behaviorNotes = pgTable("behavior_notes", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => users.id).notNull(),
  teacherId: integer("teacher_id").references(() => users.id).notNull(),
  type: text("type").notNull(),
  content: text("content").notNull(),
  date: text("date").notNull(),
});

export const webPushSubscriptions = pgTable("web_push_subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  endpoint: text("endpoint").notNull(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
});

export const homework = pgTable("homework", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").references(() => subjects.id).notNull(),
  classId: integer("class_id").references(() => classes.id).notNull(),
  description: text("description").notNull(),
  dueDate: text("due_date").notNull(),
  dateAssigned: text("date_assigned").notNull(),
});

export const exams = pgTable("exams", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").references(() => subjects.id).notNull(),
  classId: integer("class_id").references(() => classes.id).notNull(),
  category: text("category").notNull().default("Sprawdzian"),
  description: text("description").notNull(),
  date: text("date").notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").references(() => users.id).notNull(),
  receiverId: integer("receiver_id").references(() => users.id).notNull(),
  subject: text("subject"),
  content: text("content").notNull(),
  parentId: integer("parent_id"),
  isRead: integer("is_read").default(0),
  createdAt: text("created_at").notNull(),
});

export const lessonTopics = pgTable("lesson_topics", {
  id: serial("id").primaryKey(),
  scheduleId: integer("schedule_id").references(() => schedule.id).notNull(),
  date: text("date").notNull(),
  topic: text("topic").notNull(),
});

export const remarks = pgTable("remarks", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => users.id).notNull(),
  teacherId: integer("teacher_id").references(() => users.id).notNull(),
  type: text("type").notNull(),
  content: text("content").notNull(),
  points: integer("points"),
  date: text("date").notNull(),
  voidedBy: integer("voided_by"),
  voidReason: text("void_reason"),
  voidedAt: text("voided_at"),
});

export const behaviorEvaluations = pgTable("behavior_evaluations", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => users.id).notNull(),
  term: text("term").notNull(),
  grade: text("grade").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const userSettings = pgTable("user_settings", {
  userId: integer("user_id").primaryKey().references(() => users.id),
  theme: text("theme").default("system").notNull(),
  notifyGrades: integer("notify_grades").default(1).notNull(),
  notifyExams: integer("notify_exams").default(1).notNull(),
  notifyHomework: integer("notify_homework").default(1).notNull(),
  notifyAttendance: integer("notify_attendance").default(1).notNull(),
  notifySchedule: integer("notify_schedule").default(1).notNull(),
  notifyMessages: integer("notify_messages").default(1).notNull(),
  notifyRemarks: integer("notify_remarks").default(1).notNull(),
  accentColor: text("accent_color").default("emerald"),
  soundsEnabled: integer("sounds_enabled").default(0),
  showBehaviorPoints: integer("show_behavior_points").default(1).notNull(),
});

export const classEvents = pgTable("class_events", {
  id: serial("id").primaryKey(),
  classId: integer("class_id").references(() => classes.id).notNull(),
  date: text("date").notNull(),
  startLesson: integer("start_lesson").notNull(),
  endLesson: integer("end_lesson").notNull(),
  description: text("description").notNull(),
});

export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  subjectId: integer("subject_id").references(() => subjects.id).notNull(),
  targetAvg: text("target_avg").notNull(),
});

export const announcements = pgTable("announcements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  authorId: integer("author_id").references(() => users.id).notNull(),
  classId: integer("class_id").references(() => classes.id),
  createdAt: text("created_at").notNull(),
});

export const appNotifications = pgTable("app_notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  type: text("type").notNull(),
  link: text("link"),
  isRead: integer("is_read").default(0).notNull(),
  createdAt: text("created_at").notNull(),
});

export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  achievementKey: text("achievement_key").notNull(),
  unlockedAt: text("unlocked_at").notNull(),
});

export const studySessions = pgTable("study_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  subjectName: text("subject_name"),
  createdAt: text("created_at").notNull(),
});

export const classPolls = pgTable("class_polls", {
  id: serial("id").primaryKey(),
  classId: integer("class_id").references(() => classes.id).notNull(),
  authorId: integer("author_id").references(() => users.id).notNull(),
  question: text("question").notNull(),
  optionsJson: text("options_json").notNull(),
  createdAt: text("created_at").notNull(),
});

export const classPollVotes = pgTable("class_poll_votes", {
  id: serial("id").primaryKey(),
  pollId: integer("poll_id").references(() => classPolls.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  optionIndex: integer("option_index").notNull(),
  votedAt: text("voted_at").notNull(),
});

export const classMessages = pgTable("class_messages", {
  id: serial("id").primaryKey(),
  classId: integer("class_id").references(() => classes.id).notNull(),
  senderId: integer("sender_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  createdAt: text("created_at").notNull(),
});

export const studyNotes = pgTable("study_notes", {
  id: serial("id").primaryKey(),
  subjectName: text("subject_name").notNull(),
  content: text("content").notNull(),
  authorId: integer("author_id").references(() => users.id).notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at"),
});

export const noteComments = pgTable("note_comments", {
  id: serial("id").primaryKey(),
  noteId: integer("note_id").references(() => studyNotes.id).notNull(),
  authorId: integer("author_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  createdAt: text("created_at").notNull(),
});

export const noteReactions = pgTable("note_reactions", {
  id: serial("id").primaryKey(),
  noteId: integer("note_id").references(() => studyNotes.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  emoji: text("emoji").notNull(),
  createdAt: text("created_at").notNull(),
});

export const studyPresence = pgTable("study_presence", {
  userId: integer("user_id").primaryKey().references(() => users.id),
  subjectName: text("subject_name").notNull(),
  lastPingAt: text("last_ping_at").notNull(),
});
