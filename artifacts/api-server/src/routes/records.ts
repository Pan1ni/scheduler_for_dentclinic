import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, medicalRecordsTable } from "@workspace/db";
import {
  GetMedicalRecordParams,
  SaveMedicalRecordParams,
  SaveMedicalRecordBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/records/:appointmentId", async (req, res): Promise<void> => {
  const params = GetMedicalRecordParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [record] = await db
    .select()
    .from(medicalRecordsTable)
    .where(eq(medicalRecordsTable.appointmentId, params.data.appointmentId));

  if (!record) {
    res.status(404).json({ error: "No record found" });
    return;
  }

  res.json({
    id: record.id,
    appointmentId: record.appointmentId,
    content: record.content,
    updatedAt: record.updatedAt.toISOString(),
  });
});

router.put("/records/:appointmentId", async (req, res): Promise<void> => {
  const params = SaveMedicalRecordParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SaveMedicalRecordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(medicalRecordsTable)
    .where(eq(medicalRecordsTable.appointmentId, params.data.appointmentId));

  let record;
  if (existing.length > 0) {
    const [updated] = await db
      .update(medicalRecordsTable)
      .set({ content: parsed.data.content })
      .where(eq(medicalRecordsTable.appointmentId, params.data.appointmentId))
      .returning();
    record = updated;
  } else {
    const [created] = await db
      .insert(medicalRecordsTable)
      .values({
        appointmentId: params.data.appointmentId,
        content: parsed.data.content,
      })
      .returning();
    record = created;
  }

  res.json({
    id: record.id,
    appointmentId: record.appointmentId,
    content: record.content,
    updatedAt: record.updatedAt.toISOString(),
  });
});

export default router;
