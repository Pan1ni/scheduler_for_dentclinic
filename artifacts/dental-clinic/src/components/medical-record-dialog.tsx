import { useState, useEffect, useRef } from "react";
import { useGetMedicalRecord, useSaveMedicalRecord, getGetMedicalRecordQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { FileText, Save } from "lucide-react";

export function MedicalRecordDialog({ 
  open, 
  onOpenChange, 
  appointmentId, 
  patientName, 
  readOnly = false 
}: { 
  open: boolean, 
  onOpenChange: (o: boolean) => void, 
  appointmentId: number | null,
  patientName: string,
  readOnly?: boolean
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: record, isLoading } = useGetMedicalRecord(
    appointmentId as number, 
    { query: { enabled: !!appointmentId, queryKey: getGetMedicalRecordQueryKey(appointmentId as number) } }
  );
  
  const saveRecord = useSaveMedicalRecord();
  
  const [content, setContent] = useState("");
  const initRef = useRef<number | null>(null);

  useEffect(() => {
    if (open && appointmentId) {
      if (record && initRef.current !== appointmentId) {
        initRef.current = appointmentId;
        setContent(record.content);
      } else if (!record && !isLoading && initRef.current !== appointmentId) {
        initRef.current = appointmentId;
        setContent("");
      }
    } else if (!open) {
      initRef.current = null;
    }
  }, [open, appointmentId, record, isLoading]);

  const handleSave = () => {
    if (!appointmentId || readOnly) return;
    
    saveRecord.mutate({
      appointmentId,
      data: { content }
    }, {
      onSuccess: () => {
        toast({ title: "Medical record saved successfully" });
        queryClient.invalidateQueries({ queryKey: getGetMedicalRecordQueryKey(appointmentId) });
        onOpenChange(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl h-[70vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Medical Record: {patientName}
          </DialogTitle>
          <DialogDescription>
            {readOnly ? "Viewing in read-only mode." : "Update the patient's medical record for this appointment."}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 min-h-0 py-4 flex flex-col">
          {isLoading ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              Loading record...
            </div>
          ) : (
            <Textarea
              className="flex-1 resize-none bg-background/50 border-border p-4 font-sans focus-visible:ring-primary/50"
              placeholder={readOnly ? "No medical record exists." : "Type medical notes here..."}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              readOnly={readOnly}
            />
          )}
        </div>
        
        {!readOnly && (
          <DialogFooter className="shrink-0 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saveRecord.isPending || isLoading}>
              <Save className="w-4 h-4 mr-2" />
              Save Record
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
