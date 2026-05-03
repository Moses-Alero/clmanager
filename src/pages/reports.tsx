import { useMemo, useState } from "react";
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
import { useAmbassadorSales } from "@/hooks/use-referrals";
import { useOrders } from "@/hooks/use-orders";

function getMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    .toISOString()
    .slice(0, 10);

  return { start, end };
}

export default function ReportsPage() {
  const defaults = useMemo(() => getMonthRange(), []);
  const [startDate, setStartDate] = useState(defaults.start);
  const [endDate, setEndDate] = useState(defaults.end);
  const [appliedRange, setAppliedRange] = useState(defaults);

  const {
    data: salesData,
    isLoading: isLoadingSales,
    error: salesError,
  } = useAmbassadorSales(appliedRange.start, appliedRange.end);
  const { data: ordersData, isLoading: isLoadingOrders, error: ordersError } = useOrders();

  return (
    <AppShell
      title="Reports & Orders"
      description="Track ambassador sales performance and inspect admin order exports"
    >
      <Card className="border-border bg-card mb-6">
        <CardHeader>
          <CardTitle>Ambassador Sales Range</CardTitle>
          <CardDescription>Select a date range for referral sales reporting.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-4">
          <Input
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className="bg-muted border-border"
          />
          <Input
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className="bg-muted border-border"
          />
          <Button
            onClick={() => setAppliedRange({ start: startDate, end: endDate })}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Apply Range
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle>Ambassador Sales</CardTitle>
            <CardDescription>
              Sales report from {appliedRange.start} to {appliedRange.end}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {salesError ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {salesError.message}
              </div>
            ) : isLoadingSales ? (
              <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                Loading ambassador sales...
              </div>
            ) : salesData?.result.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Sales Count</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salesData.result.map((item) => (
                    <TableRow key={item.code}>
                      <TableCell className="font-medium">{item.code}</TableCell>
                      <TableCell>{item.name || "—"}</TableCell>
                      <TableCell>{item.sales_count ?? 0}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                No ambassador sales data for this range.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle>All Orders Feed</CardTitle>
            <CardDescription>Raw order list from `/referral/orders/all`.</CardDescription>
          </CardHeader>
          <CardContent>
            {ordersError ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {ordersError.message}
              </div>
            ) : isLoadingOrders ? (
              <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                Loading orders...
              </div>
            ) : ordersData?.result.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Restaurant</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Referral</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ordersData.result.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">#{order.id}</TableCell>
                      <TableCell>{order.restaurant_id}</TableCell>
                      <TableCell>{order.status}</TableCell>
                      <TableCell>{order.paid_status}</TableCell>
                      <TableCell>{order.referral_code || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                No orders found.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
