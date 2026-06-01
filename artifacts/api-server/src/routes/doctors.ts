import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, doctorsTable } from "@workspace/db";
import {
  CreateDoctorBody,
  DeleteDoctorParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/doctors", async (_req, res): Promise<void> => {
  const doctors = await db.select().from(doctorsTable);
  res.json(doctors.map((d) => ({ id: d.id, name: d.name })));
});

router.post("/doctors", async (req, res): Promise<void> => {
  const parsed = CreateDoctorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [doctor] = await db
    .insert(doctorsTable)
    .values({ name: parsed.data.name })
    .returning();

  res.status(201).json({ id: doctor.id, name: doctor.name });
});

router.delete("/doctors/:id", async (req, res): Promise<void> => {
  const params = DeleteDoctorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(doctorsTable)
    .where(eq(doctorsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
