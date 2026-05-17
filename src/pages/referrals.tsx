import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useAmbassadors,
  useCreateAmbassador,
  useUpdateAmbassadorStatus,
} from "@/hooks/use-referrals";
import { useToast } from "@/hooks/use-toast";

const filters = [
  { value: "all", label: "All" },
  { value: "enabled", label: "Enabled" },
  { value: "disabled", label: "Disabled" },
] as const;

export default function ReferralsPage() {
  const { data, isLoading, error } = useAmbassadors();
  const createAmbassador = useCreateAmbassador();
  const updateAmbassadorStatus = useUpdateAmbassadorStatus();
  const { toast } = useToast();

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [statusFilter, setStatusFilter] = useState<(typeof filters)[number]["value"]>("all");

  const filteredAmbassadors = useMemo(() => {
    const ambassadors = data?.result ?? [];

    if (statusFilter === "enabled") {
      return ambassadors.filter((ambassador) => ambassador.enabled);
    }

    if (statusFilter === "disabled") {
      return ambassadors.filter((ambassador) => !ambassador.enabled);
    }

    return ambassadors;
  }, [data, statusFilter]);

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

  const handleStatusToggle = async (code: string, enabled: boolean) => {
    try {
      await updateAmbassadorStatus.mutateAsync({
        code,
        data: { enabled: !enabled },
      });
      toast({
        title: "Success",
        description: `Referral code ${!enabled ? "enabled" : "disabled"} successfully`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update referral status",
        variant: "destructive",
      });
    }
  };

  return (
    <AppShell
      title="Referrals & Ambassadors"
      description="Create ambassador codes, manage availability and review the current referral registry"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px_1fr]">
        <Card className="h-fit border-border bg-card">
          <CardHeader>
            <CardTitle>Create Referral Code</CardTitle>
            <CardDescription>Add a new ambassador/referral code for Chop Bot campaigns.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-muted-foreground">Referral Code</label>
              <Input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="e.g. BASHIRA"
                className="border-border bg-muted uppercase"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-muted-foreground">Ambassador Name</label>
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Optional display name"
                className="border-border bg-muted"
              />
            </div>
            <Button
              onClick={handleCreate}
              disabled={createAmbassador.isPending}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {createAmbassador.isPending ? "Creating..." : "Create Code"}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>Current Referral Codes</CardTitle>
                <CardDescription>Live ambassador code list from the admin API.</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                {filters.map((filter) => (
                  <Button
                    key={filter.value}
                    variant={statusFilter === filter.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter(filter.value)}
                  >
                    {filter.label}
                  </Button>
                ))}
              </div>
            </div>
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
            ) : filteredAmbassadors.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Sales Count</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAmbassadors.map((ambassador) => (
                    <TableRow key={ambassador.id ?? ambassador.code}>
                      <TableCell className="font-medium">{ambassador.code}</TableCell>
                      <TableCell>{ambassador.name || "—"}</TableCell>
                      <TableCell>
                        <Badge variant={ambassador.enabled ? "default" : "secondary"}>
                          {ambassador.enabled ? "Enabled" : "Disabled"}
                        </Badge>
                      </TableCell>
                      <TableCell>{ambassador.sales_count ?? "—"}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-11 border-border px-4"
                          onClick={() => handleStatusToggle(ambassador.code, ambassador.enabled)}
                          disabled={updateAmbassadorStatus.isPending}
                        >
                          <span
                            className={`material-icons text-xl ${ambassador.enabled ? "text-primary" : "text-muted-foreground"}`}
                          >
                            {ambassador.enabled ? "toggle_on" : "toggle_off"}
                          </span>
                          {ambassador.enabled ? "Disable" : "Enable"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                No referral codes found for this filter.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
