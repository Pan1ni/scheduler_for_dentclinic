import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { doctorsTable } from "./doctors";

export const scheduleDoctorsTable = pgTable("schedule_doctors", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  doctorId: integer("doctor_id").notNull().references(() => doctorsTable.id, { onDelete: "cascade" }),
});

export const insertScheduleDoctorSchema = createInsertSchema(scheduleDoctorsTable).omit({ id: true });
export type InsertScheduleDoctor = z.infer<typeof insertScheduleDoctorSchema>;
export type ScheduleDoctor = typeof scheduleDoctorsTable.$inferSelect;
