import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAmbassadors, useCreateAmbassador } from "@/hooks/use-referrals";
import { useToast } from "@/hooks/use-toast";

export default function ReferralsPage() {
  const { data, isLoading, error } = useAmbassadors();
  const createAmbassador = useCreateAmbassador();
  const { toast } = useToast();

  const [code, setCode] = useState("");
  const [name, setName] = useState("");

  const handleCreate = async () => {
    if (!code.trim()) {
      toast({
        title: "Missing code",
        description: "Referral code is required.",
        variant: "destructive",
      });
      return;
    }

    try {
      await createAmbassador.mutateAsync({
        code: code.trim().toUpperCase(),
        name: name.trim() || null,
      });
      toast({ title: "Success", description: "Referral code created successfully" });
      setCode("");
      setName("");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create referral code",
        variant: "destructive",
      });
    }
  };

  return (
    <AppShell
      title="Referrals & Ambassadors"
      description="Create ambassador codes and review the current referral registry"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-6">
        <Card className="border-border bg-card h-fit">
          <CardHeader>
            <CardTitle>Create Referral Code</CardTitle>
            <CardDescription>Add a new ambassador/referral code for Chop Bot campaigns.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm text-muted-foreground mb-2">Referral Code</label>
              <Input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="e.g. BASHIRA"
                className="bg-muted border-border uppercase"
              />
            </div>
            <div>
              <label className="block text-sm text-muted-foreground mb-2">Ambassador Name</label>
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Optional display name"
                className="bg-muted border-border"
              />
            </div>
            <Button
              onClick={handleCreate}
              disabled={createAmbassador.isPending}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {createAmbassador.isPending ? "Creating..." : "Create Code"}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle>Current Referral Codes</CardTitle>
            <CardDescription>Live ambassador code list from the admin API.</CardDescription>
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {error.message}
              </div>
            ) : isLoading ? (
              <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                Loading referral codes...
              </div>
            ) : data?.result.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Sales Count</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.result.map((ambassador) => (
                    <TableRow key={ambassador.code}>
                      <TableCell className="font-medium">{ambassador.code}</TableCell>
                      <TableCell>{ambassador.name || "—"}</TableCell>
                      <TableCell>{ambassador.sales_count ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                No referral codes found.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
