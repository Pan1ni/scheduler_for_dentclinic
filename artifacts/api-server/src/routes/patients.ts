import { Router } from "express";
import { eq, or, ilike } from "drizzle-orm";
import { db, patientsTable } from "@workspace/db";
import {
  ListPatientsQueryParams,
  CreatePatientBody,
  GetPatientParams,
  DeletePatientParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/patients", async (req, res): Promise<void> => {
  const query = ListPatientsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { search } = query.data;
  let patients;

  if (search) {
    patients = await db
      .select()
      .from(patientsTable)
      .where(
        or(
          ilike(patientsTable.lastName, `%${search}%`),
          ilike(patientsTable.firstName, `%${search}%`),
          ilike(patientsTable.patronymic, `%${search}%`),
          ilike(patientsTable.recordNumber, `%${search}%`)
        )
      );
  } else {
    patients = await db.select().from(patientsTable);
  }

  res.json(
    patients.map((p) => ({
      id: p.id,
      lastName: p.lastName,
      firstName: p.firstName,
      patronymic: p.patronymic,
      recordNumber: p.recordNumber,
    }))
  );
});

router.post("/patients", async (req, res): Promise<void> => {
  const parsed = CreatePatientBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [patient] = await db
    .insert(patientsTable)
    .values({
      lastName: parsed.data.lastName,
      firstName: parsed.data.firstName,
      patronymic: parsed.data.patronymic,
      recordNumber: parsed.data.recordNumber,
    })
    .returning();

  res.status(201).json({
    id: patient.id,
    lastName: patient.lastName,
    firstName: patient.firstName,
    patronymic: patient.patronymic,
    recordNumber: patient.recordNumber,
  });
});

router.get("/patients/:id", async (req, res): Promise<void> => {
  const params = GetPatientParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [patient] = await db
    .select()
    .from(patientsTable)
    .where(eq(patientsTable.id, params.data.id));

  if (!patient) {
    res.status(404).json({ error: "Patient not found" });
    return;
  }

  res.json({
    id: patient.id,
    lastName: patient.lastName,
    firstName: patient.firstName,
    patronymic: patient.patronymic,
    recordNumber: patient.recordNumber,
  });
});

router.delete("/patients/:id", async (req, res): Promise<void> => {
  const params = DeletePatientParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(patientsTable)
    .where(eq(patientsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Patient not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
