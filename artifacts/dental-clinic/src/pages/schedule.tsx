import { useState, useEffect } from "react";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Calendar as CalendarIcon, LogOut, Users, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { PatientListDialog } from "@/components/patient-list-dialog";
import { AdminDataDialog } from "@/components/admin-data-dialog";
import { ScheduleTable } from "@/components/schedule-table";

export function Schedule() {
  const { name, role, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [date, setDate] = useState<Date>(new Date());
  
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  
  const [patientListOpen, setPatientListOpen] = useState(false);
  const [adminDataOpen, setAdminDataOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  const formattedDate = format(date, "yyyy-MM-dd");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center font-bold">
            CD
          </div>
          <span className="font-semibold text-lg text-primary tracking-tight">Clear Dental</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-sm font-medium">{name}</span>
            <span className="text-xs text-muted-foreground">{role}</span>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
            <LogOut className="w-4 h-4" />
            Log Out
          </Button>
        </div>
      </header>

      <div className="flex-1 flex flex-col p-6 gap-6 max-w-[1600px] mx-auto w-full">
        <div className="flex items-center justify-between bg-card p-4 rounded-xl border border-border shadow-sm">
          <div className="flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-[240px] justify-start text-left font-normal bg-background">
                  <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                  {format(date, "PPP")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => d && setDate(d)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={() => setPatientListOpen(true)} className="gap-2">
              <Users className="w-4 h-4" />
              Patient List
            </Button>
            
            {role === "Administrator" && (
              <Button variant="default" onClick={() => setAdminDataOpen(true)} className="gap-2">
                <Database className="w-4 h-4" />
                Data Management
              </Button>
            )}
          </div>
        </div>

        <div className="flex-1 flex gap-6 min-h-0">
          <ScheduleTable 
            date={formattedDate} 
            selectedDoctorId={selectedDoctorId} 
            onSelectDoctor={setSelectedDoctorId}
            role={role}
          />
        </div>
      </div>

      <PatientListDialog open={patientListOpen} onOpenChange={setPatientListOpen} />
      {role === "Administrator" && (
        <AdminDataDialog open={adminDataOpen} onOpenChange={setAdminDataOpen} date={formattedDate} />
      )}
    </div>
  );
}
