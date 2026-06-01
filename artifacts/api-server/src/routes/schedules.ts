import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, scheduleDoctorsTable, doctorsTable } from "@workspace/db";
import {
  ListScheduleDoctorsQueryParams,
  AddDoctorToScheduleBody,
  RemoveDoctorFromScheduleParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/schedules/doctors", async (req, res): Promise<void> => {
  const query = ListScheduleDoctorsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { date } = query.data;

  const entries = await db
    .select({
      id: doctorsTable.id,
      name: doctorsTable.name,
    })
    .from(scheduleDoctorsTable)
    .innerJoin(doctorsTable, eq(scheduleDoctorsTable.doctorId, doctorsTable.id))
    .where(eq(scheduleDoctorsTable.date, date));

  res.json(entries);
});

router.post("/schedules/doctors", async (req, res): Promise<void> => {
  const parsed = AddDoctorToScheduleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(scheduleDoctorsTable)
    .where(
      and(
        eq(scheduleDoctorsTable.date, parsed.data.date),
        eq(scheduleDoctorsTable.doctorId, parsed.data.doctorId)
      )
    );

  if (existing.length > 0) {
    res.status(201).json({
      id: existing[0].id,
      date: existing[0].date,
      doctorId: existing[0].doctorId,
    });
    return;
  }

  const [entry] = await db
    .insert(scheduleDoctorsTable)
    .values({ date: parsed.data.date, doctorId: parsed.data.doctorId })
    .returning();

  res.status(201).json({
    id: entry.id,
    date: entry.date,
    doctorId: entry.doctorId,
  });
});

router.delete("/schedules/doctors/:id", async (req, res): Promise<void> => {
  const params = RemoveDoctorFromScheduleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(scheduleDoctorsTable)
    .where(eq(scheduleDoctorsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Schedule entry not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
