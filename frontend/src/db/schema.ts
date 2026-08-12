import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const classes = sqliteTable("classes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  supervisorId: integer("supervisor_id"),
});

export const groups = sqliteTable("groups", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  classId: integer("class_id").notNull(),
  name: text("name").notNull(),
});

export const groupStudents = sqliteTable("group_students", {
  groupId: integer("group_id").notNull(),
  studentId: integer("student_id").notNull(),
});

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  password: text("password").notNull(),
  role: text("role").default("student").notNull(),
  classId: integer("class_id"),
  permissions: text("permissions"),
  baseBehaviorPoints: integer("base_behavior_points").default(100),
  initials: text("initials"),
  avatarBase64: text("avatar_base64"),
});

export const subjects = sqliteTable("subjects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
});

export const gradeColumns = sqliteTable("grade_columns", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subjectId: integer("subject_id").notNull(),
  classId: integer("class_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  weight: integer("weight").notNull().default(1),
  date: text("date").notNull(),
  category: text("category").default("inne"),
});

export const grades = sqliteTable("grades", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  studentId: integer("student_id").notNull(),
  columnId: integer("column_id").notNull(),
  value: text("value").notNull(),
  date: text("date").notNull(),
});

export const attendance = sqliteTable("attendance", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  studentId: integer("student_id").notNull(),
  subjectId: integer("subject_id").notNull(),
  status: text("status").notNull(),
  date: text("date").notNull(),
});

export const bellTimes = sqliteTable("bell_times", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  lessonNumber: integer("lesson_number").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
});

export const holidays = sqliteTable("holidays", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(),
  name: text("name").notNull(),
});

export const schedule = sqliteTable("schedule", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subjectId: integer("subject_id").notNull(),
  classId: integer("class_id").notNull(),
  teacherId: integer("teacher_id").notNull(),
  groupId: integer("group_id"),
  dayOfWeek: integer("day_of_week").notNull(),
  lessonNumber: integer("lesson_number").notNull(),
  room: text("room"),
  topic: text("topic"),
});

export const scheduleChanges = sqliteTable("schedule_changes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(),
  scheduleId: integer("schedule_id").notNull(),
  type: text("type").notNull(),
  newTeacherId: integer("new_teacher_id"),
  newRoom: text("new_room"),
  comment: text("comment"),
  newLessonNumber: integer("new_lesson_number"),
});

export const behaviorNotes = sqliteTable("behavior_notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  studentId: integer("student_id").notNull(),
  teacherId: integer("teacher_id").notNull(),
  type: text("type").notNull(),
  content: text("content").notNull(),
  date: text("date").notNull(),
});

export const webPushSubscriptions = sqliteTable("web_push_subscriptions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  endpoint: text("endpoint").notNull(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
});

export const homework = sqliteTable("homework", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subjectId: integer("subject_id").notNull(),
  classId: integer("class_id").notNull(),
  description: text("description").notNull(),
  dueDate: text("due_date").notNull(),
  dateAssigned: text("date_assigned").notNull(),
});

export const exams = sqliteTable("exams", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subjectId: integer("subject_id").notNull(),
  classId: integer("class_id").notNull(),
  category: text("category").notNull().default("Sprawdzian"),
  description: text("description").notNull(),
  date: text("date").notNull(),
});

export const messages = sqliteTable("messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  senderId: integer("sender_id").notNull(),
  receiverId: integer("receiver_id").notNull(),
  subject: text("subject"),
  content: text("content").notNull(),
  parentId: integer("parent_id"),
  isRead: integer("is_read").default(0),
  createdAt: text("created_at").notNull(),
});

export const lessonTopics = sqliteTable("lesson_topics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  scheduleId: integer("schedule_id").notNull(),
  date: text("date").notNull(),
  topic: text("topic").notNull(),
});

export const remarks = sqliteTable("remarks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  studentId: integer("student_id").notNull(),
  teacherId: integer("teacher_id").notNull(),
  type: text("type").notNull(),
  content: text("content").notNull(),
  points: integer("points"),
  date: text("date").notNull(),
  voidedBy: integer("voided_by"),
  voidReason: text("void_reason"),
  voidedAt: text("voided_at"),
});

export const userSettings = sqliteTable("user_settings", {
  userId: integer("user_id").primaryKey(),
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
});

export const classEvents = sqliteTable("class_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  classId: integer("class_id").notNull(),
  date: text("date").notNull(),
  startLesson: integer("start_lesson").notNull(),
  endLesson: integer("end_lesson").notNull(),
  description: text("description").notNull(),
});

export const goals = sqliteTable("goals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  subjectId: integer("subject_id").notNull(),
  targetAvg: text("target_avg").notNull(),
});

export const announcements = sqliteTable("announcements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  authorId: integer("author_id").notNull(),
  classId: integer("class_id"),
  createdAt: text("created_at").notNull(),
});

export const appNotifications = sqliteTable("app_notifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  type: text("type").notNull(),
  link: text("link"),
  isRead: integer("is_read").default(0).notNull(),
  createdAt: text("created_at").notNull(),
});

export const userAchievements = sqliteTable("user_achievements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  achievementKey: text("achievement_key").notNull(),
  unlockedAt: text("unlocked_at").notNull(),
});

export const studySessions = sqliteTable("study_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  subjectName: text("subject_name"),
  createdAt: text("created_at").notNull(),
});

export const classPolls = sqliteTable("class_polls", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  classId: integer("class_id").notNull(),
  authorId: integer("author_id").notNull(),
  question: text("question").notNull(),
  optionsJson: text("options_json").notNull(),
  createdAt: text("created_at").notNull(),
});

export const classPollVotes = sqliteTable("class_poll_votes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pollId: integer("poll_id").notNull(),
  userId: integer("user_id").notNull(),
  optionIndex: integer("option_index").notNull(),
  votedAt: text("voted_at").notNull(),
});

export const classMessages = sqliteTable("class_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  classId: integer("class_id").notNull(),
  senderId: integer("sender_id").notNull(),
  content: text("content").notNull(),
  createdAt: text("created_at").notNull(),
});

export const studyNotes = sqliteTable("study_notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subjectName: text("subject_name").notNull(),
  content: text("content").notNull(),
  authorId: integer("author_id").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at"),
});

export const noteComments = sqliteTable("note_comments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  noteId: integer("note_id").notNull(),
  authorId: integer("author_id").notNull(),
  content: text("content").notNull(),
  createdAt: text("created_at").notNull(),
});

export const noteReactions = sqliteTable("note_reactions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  noteId: integer("note_id").notNull(),
  userId: integer("user_id").notNull(),
  emoji: text("emoji").notNull(),
  createdAt: text("created_at").notNull(),
});

export const studyPresence = sqliteTable("study_presence", {
  userId: integer("user_id").primaryKey(),
  subjectName: text("subject_name").notNull(),
  lastPingAt: text("last_ping_at").notNull(),
});

