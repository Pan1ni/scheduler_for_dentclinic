import { useState } from "react";
import { 
  useListScheduleDoctors, 
  useListAppointments,
  useUpdateAppointmentStatus,
  getListAppointmentsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  ContextMenu, 
  ContextMenuContent, 
  ContextMenuItem, 
  ContextMenuTrigger,
  ContextMenuSeparator
} from "@/components/ui/context-menu";
import { MedicalRecordDialog } from "@/components/medical-record-dialog";
import { FileText, CirclePlay, CheckCircle2, Flag } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const TIME_SLOTS = [
  "9:00-10:00", "10:00-11:00", "11:00-12:00", "12:00-13:00", 
  "13:00-14:00", "15:00-16:00", "16:00-17:00", "17:00-18:00", 
  "18:00-19:00", "19:00-20:00", "20:00-21:00"
];

export function ScheduleTable({ 
  date, 
  selectedDoctorId, 
  onSelectDoctor,
  role
}: { 
  date: string, 
  selectedDoctorId: number | null, 
  onSelectDoctor: (id: number | null) => void,
  role: string | null
}) {
  const queryClient = useQueryClient();
  
  const { data: doctors = [] } = useListScheduleDoctors({ date });
  const { data: appointments = [] } = useListAppointments({ date });
  const updateStatus = useUpdateAppointmentStatus();
  
  const [recordDialogOpen, setRecordDialogOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<number | null>(null);
  const [selectedPatientName, setSelectedPatientName] = useState("");

  const handleStatusUpdate = (appointmentId: number, status: string | null) => {
    updateStatus.mutate({ id: appointmentId, data: { status } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey({ date }) });
      }
    });
  };

  const openRecord = (appointmentId: number, patientName: string) => {
    setSelectedAppointmentId(appointmentId);
    setSelectedPatientName(patientName);
    setRecordDialogOpen(true);
  };

  // Get selected doctor's appointments for left panel
  console.log("appointments RAW:", appointments);
  const selectedDoctorAppointments = appointments.filter(a => a.doctorId === selectedDoctorId);

  return (
    <>
      <MedicalRecordDialog 
        open={recordDialogOpen} 
        onOpenChange={setRecordDialogOpen}
        appointmentId={selectedAppointmentId}
        patientName={selectedPatientName}
        readOnly={role === "Administrator"}
      />

      {/* Left side panel */}
      <Card className="w-[300px] shrink-0 border-border/60 shadow-sm flex flex-col">
        <CardHeader className="py-4 border-b bg-muted/20">
          <CardTitle className="text-base">Selected Schedule</CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-auto">
          {!selectedDoctorId ? (
            <div className="h-full flex items-center justify-center text-muted-foreground p-6 text-center text-sm">
              Select a doctor's column to view their schedule
            </div>
          ) : selectedDoctorAppointments.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground p-6 text-center text-sm">
              No appointments for selected doctor
            </div>
          ) : (
            <div className="divide-y divide-border">
              {TIME_SLOTS.map(slot => {
                const appt = selectedDoctorAppointments.find(a => a.timeSlot === slot);
                if (!appt) return null;
                return (
                  <div key={appt.id} className="p-3 text-sm hover:bg-muted/50 transition-colors">
                    <div className="font-medium mb-1">{appt.patientName}</div>
                    <div className="flex justify-between items-center text-xs text-muted-foreground font-mono">
                      <span>{appt.recordNumber}</span>
                      <span>{slot}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Table */}
      <div className="flex-1 bg-card rounded-xl border border-border shadow-sm overflow-auto">
        {doctors.length === 0 ? (
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/30 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 font-medium text-muted-foreground border-b w-32 border-r">Time</th>
                <th className="px-4 py-3 font-medium text-muted-foreground border-b italic">No doctors scheduled</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {TIME_SLOTS.map(slot => (
                <tr key={slot} className="hover:bg-muted/30">
                  <td className="px-4 py-3 border-r font-medium text-muted-foreground whitespace-nowrap">{slot}</td>
                  <td className="px-4 py-3 bg-muted/10"></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/30 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-4 py-3 font-medium text-muted-foreground border-b w-32 border-r shadow-[1px_0_0_0_var(--color-border)] sticky left-0 bg-muted/30 z-20">Time</th>
                {doctors.map(doctor => (
                  <th 
                    key={doctor.id} 
                    className={`px-4 py-3 font-medium border-b border-r cursor-pointer transition-colors ${selectedDoctorId === doctor.id ? 'bg-primary/10 text-primary font-semibold' : 'text-foreground hover:bg-muted/50'}`}
                    onClick={() => onSelectDoctor(doctor.id)}
                  >
                    {doctor.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {TIME_SLOTS.map(slot => (
                <tr key={slot} className="group">
                  <td className="px-4 py-3 border-r font-medium text-muted-foreground whitespace-nowrap shadow-[1px_0_0_0_var(--color-border)] sticky left-0 bg-card z-10 group-hover:bg-muted/30 transition-colors">
                    {slot}
                  </td>
                  {doctors.map(doctor => {
                    const appt = appointments.find(a => a.doctorId === doctor.id && a.timeSlot === slot);
                    const isSelected = selectedDoctorId === doctor.id;
                    
                    if (!appt) {
                      return (
                        <td 
                          key={`${doctor.id}-${slot}`} 
                          className={`px-4 py-3 border-r cursor-pointer transition-colors ${isSelected ? 'bg-primary/5' : 'hover:bg-muted/30'}`}
                          onClick={() => onSelectDoctor(doctor.id)}
                        />
                      );
                    }

                    return (
                      <ContextMenu key={appt.id}>
                        <ContextMenuTrigger asChild>
                          <td 
                            className={`px-4 py-3 border-r cursor-pointer transition-colors ${isSelected ? 'bg-primary/10' : 'hover:bg-muted/30'}`}
                            onClick={() => onSelectDoctor(doctor.id)}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium truncate pr-2" title={appt.patientName || ""}>
                                {appt.patientName}
                              </span>
                              {appt.status === 'in_progress' && <div className="w-2.5 h-2.5 rounded-full bg-yellow-500 shrink-0 shadow-sm" title="In Progress" />}
                              {appt.status === 'ended' && <div className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0 shadow-sm" title="Ended" />}
                              {appt.status === 'marked' && <div className="w-2.5 h-2.5 rounded-full bg-green-500 shrink-0 shadow-sm" title="Marked" />}
                            </div>
                          </td>
                        </ContextMenuTrigger>
                        <ContextMenuContent className="w-48">
                          {role === "Doctor" && (
                            <>
                              <ContextMenuItem onClick={() => openRecord(appt.id, appt.patientName || "Patient")}>
                                <FileText className="mr-2 h-4 w-4" />
                                Medical Record
                              </ContextMenuItem>
                              <ContextMenuSeparator />
                              <ContextMenuItem onClick={() => handleStatusUpdate(appt.id, 'in_progress')}>
                                <CirclePlay className="mr-2 h-4 w-4 text-yellow-500" />
                                In Progress
                              </ContextMenuItem>
                              <ContextMenuItem onClick={() => handleStatusUpdate(appt.id, 'ended')}>
                                <CheckCircle2 className="mr-2 h-4 w-4 text-red-500" />
                                Appointment Ended
                              </ContextMenuItem>
                              <ContextMenuItem onClick={() => handleStatusUpdate(appt.id, null)}>
                                Clear Status
                              </ContextMenuItem>
                            </>
                          )}
                          {role === "Administrator" && (
                            <>
                              <ContextMenuItem onClick={() => handleStatusUpdate(appt.id, 'marked')}>
                                <Flag className="mr-2 h-4 w-4 text-green-500" />
                                Mark Patient
                              </ContextMenuItem>
                              <ContextMenuSeparator />
                              <ContextMenuItem onClick={() => openRecord(appt.id, appt.patientName || "Patient")}>
                                <FileText className="mr-2 h-4 w-4" />
                                Open Medical Record
                              </ContextMenuItem>
                            </>
                          )}
                        </ContextMenuContent>
                      </ContextMenu>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
