import { useState } from "react";
import { 
  useListDoctors, 
  useCreateDoctor, 
  useListScheduleDoctors, 
  useAddDoctorToSchedule, 
  useRemoveDoctorFromSchedule,
  useListPatients,
  useCreatePatient,
  useDeletePatient,
  useCreateAppointment,
  getListScheduleDoctorsQueryKey,
  getListDoctorsQueryKey,
  getListPatientsQueryKey,
  getListAppointmentsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, UserPlus } from "lucide-react";

const TIME_SLOTS = [
  "9:00-10:00", "10:00-11:00", "11:00-12:00", "12:00-13:00", 
  "13:00-14:00", "15:00-16:00", "16:00-17:00", "17:00-18:00", 
  "18:00-19:00", "19:00-20:00", "20:00-21:00"
];

export function AdminDataDialog({ open, onOpenChange, date }: { open: boolean, onOpenChange: (o: boolean) => void, date: string }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden">
        <div className="p-6 pb-2 shrink-0">
          <DialogHeader>
            <DialogTitle>Data Management</DialogTitle>
            <DialogDescription>Manage doctors, patients, and appointments for {date}.</DialogDescription>
          </DialogHeader>
        </div>
        
        <Tabs defaultValue="doctors" className="flex-1 flex flex-col min-h-0">
          <div className="px-6 shrink-0">
            <TabsList className="w-full">
              <TabsTrigger value="doctors" className="flex-1">Doctors</TabsTrigger>
              <TabsTrigger value="appointments" className="flex-1">Appointments</TabsTrigger>
              <TabsTrigger value="patients" className="flex-1">Patients</TabsTrigger>
            </TabsList>
          </div>
          
          <ScrollArea className="flex-1 px-6 pb-6">
            <div className="mt-4">
              <TabsContent value="doctors" className="mt-0">
                <DoctorsTab date={date} />
              </TabsContent>
              
              <TabsContent value="appointments" className="mt-0">
                <AppointmentsTab date={date} />
              </TabsContent>
              
              <TabsContent value="patients" className="mt-0">
                <PatientsTab />
              </TabsContent>
            </div>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function DoctorsTab({ date }: { date: string }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [newDoctorName, setNewDoctorName] = useState("");
  const [selectedDoctorToAdd, setSelectedDoctorToAdd] = useState<string>("");

  const { data: allDoctors = [] } = useListDoctors();
  const { data: scheduledDoctors = [] } = useListScheduleDoctors({ date });
  
  const createDoctor = useCreateDoctor();
  const addDoctorToSchedule = useAddDoctorToSchedule();
  const removeDoctorFromSchedule = useRemoveDoctorFromSchedule();

  const handleCreateDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoctorName) return;
    
    createDoctor.mutate({ data: { name: newDoctorName } }, {
      onSuccess: () => {
        setNewDoctorName("");
        queryClient.invalidateQueries({ queryKey: getListDoctorsQueryKey() });
        toast({ title: "Doctor created successfully" });
      }
    });
  };

  const handleAddToSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctorToAdd) return;
    
    addDoctorToSchedule.mutate({ data: { date, doctorId: parseInt(selectedDoctorToAdd, 10) } }, {
      onSuccess: () => {
        setSelectedDoctorToAdd("");
        queryClient.invalidateQueries({ queryKey: getListScheduleDoctorsQueryKey({ date }) });
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey({ date }) });
        toast({ title: "Doctor added to schedule" });
      }
    });
  };

  const handleRemoveFromSchedule = (doctorId: number) => {
    removeDoctorFromSchedule.mutate({ id: doctorId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListScheduleDoctorsQueryKey({ date }) });
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey({ date }) });
        toast({ title: "Doctor removed from schedule" });
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-medium border-b pb-2">Create New Doctor in System</h3>
        <form onSubmit={handleCreateDoctor} className="flex gap-3">
          <Input 
            placeholder="Doctor Full Name" 
            value={newDoctorName}
            onChange={(e) => setNewDoctorName(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" disabled={createDoctor.isPending || !newDoctorName}>
            <Plus className="w-4 h-4 mr-2" />
            Create
          </Button>
        </form>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium border-b pb-2">Add Doctor to Schedule ({date})</h3>
        <form onSubmit={handleAddToSchedule} className="flex gap-3">
          <div className="flex-1">
            <Select value={selectedDoctorToAdd} onValueChange={setSelectedDoctorToAdd}>
              <SelectTrigger>
                <SelectValue placeholder="Select a doctor" />
              </SelectTrigger>
              <SelectContent>
                {allDoctors.map(doc => (
                  <SelectItem key={doc.id} value={doc.id.toString()}>{doc.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={addDoctorToSchedule.isPending || !selectedDoctorToAdd}>
            Add to Schedule
          </Button>
        </form>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium border-b pb-2">Doctors Scheduled for {date}</h3>
        {scheduledDoctors.length === 0 ? (
          <p className="text-sm text-muted-foreground">No doctors scheduled for this date.</p>
        ) : (
          <ul className="space-y-2 border rounded-md p-2 divide-y">
            {scheduledDoctors.map(doc => (
              <li key={doc.id} className="flex items-center justify-between py-2 px-2">
                <span className="font-medium">{doc.name}</span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleRemoveFromSchedule(doc.id)}
                  disabled={removeDoctorFromSchedule.isPending}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function AppointmentsTab({ date }: { date: string }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [doctorId, setDoctorId] = useState("");
  const [patientId, setPatientId] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  
  const { data: scheduledDoctors = [] } = useListScheduleDoctors({ date });
  const { data: patients = [] } = useListPatients({});
  const createAppointment = useCreateAppointment();

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId || !patientId || !timeSlot) return;
    
    createAppointment.mutate({
      data: {
        date,
        doctorId: parseInt(doctorId, 10),
        patientId: parseInt(patientId, 10),
        timeSlot
      }
    }, {
      onSuccess: () => {
        setDoctorId("");
        setPatientId("");
        setTimeSlot("");
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey({ date }) });
        toast({ title: "Appointment created successfully" });
      }
    });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium border-b pb-2">Schedule Appointment</h3>
      <form onSubmit={handleCreateAppointment} className="space-y-4">
        <div className="grid gap-2">
          <Label>Doctor (Scheduled for {date})</Label>
          <Select value={doctorId} onValueChange={setDoctorId}>
            <SelectTrigger>
              <SelectValue placeholder="Select doctor" />
            </SelectTrigger>
            <SelectContent>
              {scheduledDoctors.map(doc => (
                <SelectItem key={doc.id} value={doc.id.toString()}>{doc.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="grid gap-2">
          <Label>Time Slot</Label>
          <Select value={timeSlot} onValueChange={setTimeSlot}>
            <SelectTrigger>
              <SelectValue placeholder="Select time slot" />
            </SelectTrigger>
            <SelectContent>
              {TIME_SLOTS.map(slot => (
                <SelectItem key={slot} value={slot}>{slot}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="grid gap-2">
          <Label>Patient</Label>
          <Select value={patientId} onValueChange={setPatientId}>
            <SelectTrigger>
              <SelectValue placeholder="Select patient" />
            </SelectTrigger>
            <SelectContent>
              {patients.map(p => (
                <SelectItem key={p.id} value={p.id.toString()}>
                  {p.lastName} {p.firstName} {p.patronymic} ({p.recordNumber})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <Button type="submit" className="w-full" disabled={createAppointment.isPending || !doctorId || !patientId || !timeSlot}>
          Create Appointment
        </Button>
      </form>
    </div>
  );
}

function PatientsTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [patronymic, setPatronymic] = useState("");
  const [recordNumber, setRecordNumber] = useState("");
  
  const createPatient = useCreatePatient();
  const deletePatient = useDeletePatient();
  const { data: patients = [] } = useListPatients({});

  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lastName || !firstName || !patronymic || !recordNumber) return;
    
    createPatient.mutate({
      data: { lastName, firstName, patronymic, recordNumber }
    }, {
      onSuccess: () => {
        setLastName("");
        setFirstName("");
        setPatronymic("");
        setRecordNumber("");
        queryClient.invalidateQueries({ queryKey: getListPatientsQueryKey() });
        toast({ title: "Patient created successfully" });
      }
    });
  };

  const handleDeletePatient = (id: number) => {
    deletePatient.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPatientsQueryKey() });
        toast({ title: "Patient deleted" });
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-medium border-b pb-2">Register New Patient</h3>
        <form onSubmit={handleCreatePatient} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Last Name</Label>
              <Input value={lastName} onChange={e => setLastName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>First Name</Label>
              <Input value={firstName} onChange={e => setFirstName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Patronymic</Label>
              <Input value={patronymic} onChange={e => setPatronymic(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Medical Record #</Label>
              <Input value={recordNumber} onChange={e => setRecordNumber(e.target.value)} required />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={createPatient.isPending}>
            <UserPlus className="w-4 h-4 mr-2" />
            Register Patient
          </Button>
        </form>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium border-b pb-2">Delete Patient</h3>
        {patients.length === 0 ? (
          <p className="text-sm text-muted-foreground">No patients in database.</p>
        ) : (
          <ul className="space-y-2 border rounded-md p-2 divide-y">
            {patients.map(p => (
              <li key={p.id} className="flex items-center justify-between py-2 px-2">
                <div className="flex flex-col">
                  <span className="font-medium">{p.lastName} {p.firstName} {p.patronymic}</span>
                  <span className="text-xs text-muted-foreground font-mono">{p.recordNumber}</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDeletePatient(p.id)}
                  disabled={deletePatient.isPending}
                  title="Delete Patient"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
