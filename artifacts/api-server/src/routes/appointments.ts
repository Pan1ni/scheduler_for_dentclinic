import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, appointmentsTable, patientsTable } from "@workspace/db";
import {
  ListAppointmentsQueryParams,
  CreateAppointmentBody,
  DeleteAppointmentParams,
  UpdateAppointmentStatusParams,
  UpdateAppointmentStatusBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/appointments", async (req, res): Promise<void> => {
  const query = ListAppointmentsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { date, doctorId } = query.data;

  const conditions = [eq(appointmentsTable.date, date)];
  if (doctorId != null) {
    conditions.push(eq(appointmentsTable.doctorId, doctorId));
  }

  const rows = await db
    .select({
      id: appointmentsTable.id,
      date: appointmentsTable.date,
      doctorId: appointmentsTable.doctorId,
      patientId: appointmentsTable.patientId,
      timeSlot: appointmentsTable.timeSlot,
      status: appointmentsTable.status,
      lastName: patientsTable.lastName,
      firstName: patientsTable.firstName,
      patronymic: patientsTable.patronymic,
      recordNumber: patientsTable.recordNumber,
    })
    .from(appointmentsTable)
    .innerJoin(patientsTable, eq(appointmentsTable.patientId, patientsTable.id))
    .where(and(...conditions));

  res.json(
    rows.map((r) => ({
      id: r.id,
      date: r.date,
      doctorId: r.doctorId,
      patientId: r.patientId,
      timeSlot: r.timeSlot,
      status: r.status,
      patientName: `${r.lastName} ${r.firstName} ${r.patronymic}`,
      recordNumber: r.recordNumber,
    }))
  );
});

router.post("/appointments", async (req, res): Promise<void> => {
  const parsed = CreateAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const patient = await db
    .select()
    .from(patientsTable)
    .where(eq(patientsTable.id, parsed.data.patientId));

  if (patient.length === 0) {
    res.status(404).json({ error: "Patient not found" });
    return;
  }

  const [appt] = await db
    .insert(appointmentsTable)
    .values({
      date: parsed.data.date,
      doctorId: parsed.data.doctorId,
      patientId: parsed.data.patientId,
      timeSlot: parsed.data.timeSlot,
      status: null,
    })
    .returning();

  const p = patient[0];
  res.status(201).json({
    id: appt.id,
    date: appt.date,
    doctorId: appt.doctorId,
    patientId: appt.patientId,
    timeSlot: appt.timeSlot,
    status: appt.status,
    patientName: `${p.lastName} ${p.firstName} ${p.patronymic}`,
    recordNumber: p.recordNumber,
  });
});

router.delete("/appointments/:id", async (req, res): Promise<void> => {
  const params = DeleteAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(appointmentsTable)
    .where(eq(appointmentsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/appointments/:id/status", async (req, res): Promise<void> => {
  const params = UpdateAppointmentStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateAppointmentStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(appointmentsTable)
    .set({ status: parsed.data.status })
    .where(eq(appointmentsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  const patient = await db
    .select()
    .from(patientsTable)
    .where(eq(patientsTable.id, updated.patientId));

  const p = patient[0];
  res.json({
    id: updated.id,
    date: updated.date,
    doctorId: updated.doctorId,
    patientId: updated.patientId,
    timeSlot: updated.timeSlot,
    status: updated.status,
    patientName: p ? `${p.lastName} ${p.firstName} ${p.patronymic}` : null,
    recordNumber: p ? p.recordNumber : null,
  });
});

export default router;
