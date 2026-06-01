import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2 } from "lucide-react";

export function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const [name, setName] = useState("");
  const [role, setRole] = useState<"Administrator" | "Doctor" | "">("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && role) {
      login(name, role as "Administrator" | "Doctor");
      setLocation("/schedule");
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background p-4">
      <div className="mb-8 flex flex-col items-center gap-2">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <Building2 className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-primary">Clear Dental</h1>
      </div>
      
      <Card className="w-full max-w-md shadow-lg border-border/50">
        <CardHeader className="space-y-1 pb-6">
          <CardTitle className="text-xl font-medium text-center">System Login</CardTitle>
          <CardDescription className="text-center text-muted-foreground">
            Enter your credentials to access the scheduling system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center gap-4">
              <Label htmlFor="name" className="w-24 text-right">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="First Last"
                className="flex-1"
                required
              />
            </div>
            <div className="flex items-center gap-4">
              <Label htmlFor="role" className="w-24 text-right">Specialty</Label>
              <div className="flex-1">
                <Select value={role} onValueChange={(value: any) => setRole(value)} required>
                  <SelectTrigger id="role" className="w-full">
                    <SelectValue placeholder="Select specialty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Administrator">Administrator</SelectItem>
                    <SelectItem value="Doctor">Doctor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="pt-2">
              <Button type="submit" className="w-full h-11 text-base font-medium shadow-sm transition-all active:scale-[0.98]">
                Log In
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      <p className="mt-8 text-sm text-muted-foreground">
        A clinical scheduling project
      </p>
    </div>
  );
}
