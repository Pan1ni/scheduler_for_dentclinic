import { useState } from "react";
import { useListPatients } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export function PatientListDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (o: boolean) => void }) {
  const [search, setSearch] = useState("");
  
  const { data: patients = [], isLoading } = useListPatients({ search });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Patient Registry</DialogTitle>
          <DialogDescription>View all registered patients in the system.</DialogDescription>
        </DialogHeader>
        
        <div className="relative mb-4 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name or record number..." 
            className="pl-9 bg-muted/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex-1 border rounded-md overflow-hidden min-h-0 flex flex-col">
          <Table>
            <TableHeader className="bg-muted/50 sticky top-0 z-10">
              <TableRow>
                <TableHead className="w-[120px]">Record #</TableHead>
                <TableHead>Full Name</TableHead>
              </TableRow>
            </TableHeader>
          </Table>
          <ScrollArea className="flex-1">
            <Table>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center py-8 text-muted-foreground">Loading patients...</TableCell>
                  </TableRow>
                ) : patients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center py-8 text-muted-foreground">No patients found</TableCell>
                  </TableRow>
                ) : (
                  patients.map(patient => (
                    <TableRow key={patient.id}>
                      <TableCell className="font-mono text-sm">{patient.recordNumber}</TableCell>
                      <TableCell className="font-medium">
                        {patient.lastName} {patient.firstName} {patient.patronymic}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
