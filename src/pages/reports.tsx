import { Fragment, useMemo, useState } from "react";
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
import { useAmbassadorSales } from "@/hooks/use-referrals";
import { useOrders } from "@/hooks/use-orders";
import { formatCurrency } from "@/lib/utils";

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

function formatDateTime(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function customerName(customer: {
  first_name: string;
  last_name?: string | null;
  username?: string | null;
}) {
  const fullName = [customer.first_name, customer.last_name].filter(Boolean).join(" ");
  return fullName || customer.username || "Unknown customer";
}

const PAGE_SIZE = 10;

export default function ReportsPage() {
  const defaults = useMemo(() => getMonthRange(), []);
  const [startDate, setStartDate] = useState(defaults.start);
  const [endDate, setEndDate] = useState(defaults.end);
  const [appliedRange, setAppliedRange] = useState(defaults);
  const [page, setPage] = useState(1);
  const [expandedCartIds, setExpandedCartIds] = useState<number[]>([]);

  const {
    data: salesData,
    isLoading: isLoadingSales,
    error: salesError,
  } = useAmbassadorSales(appliedRange.start, appliedRange.end);
  const { data: ordersData, isLoading: isLoadingOrders, error: ordersError } = useOrders(page, PAGE_SIZE);

  const ordersPage = ordersData?.result;
  const orders = ordersPage?.items ?? [];
  const pagination = ordersPage?.pagination;

  const toggleExpanded = (cartId: number) => {
    setExpandedCartIds((current) =>
      current.includes(cartId)
        ? current.filter((value) => value !== cartId)
        : [...current, cartId],
    );
  };

  return (
    <AppShell
      title="Reports & Orders"
      description="Track ambassador sales performance and inspect the live admin orders feed"
    >
      <Card className="mb-6 border-border bg-card">
        <CardHeader>
          <CardTitle>Ambassador Sales Range</CardTitle>
          <CardDescription>Select a date range for referral sales reporting.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr_auto]">
          <Input
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className="border-border bg-muted"
          />
          <Input
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className="border-border bg-muted"
          />
          <Button
            onClick={() => setAppliedRange({ start: startDate, end: endDate })}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Apply Range
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[0.95fr_1.35fr]">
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
                    <TableHead>Status</TableHead>
                    <TableHead>Sales Count</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salesData.result.map((item) => (
                    <TableRow key={item.id ?? item.code}>
                      <TableCell className="font-medium">{item.code}</TableCell>
                      <TableCell>{item.name || "—"}</TableCell>
                      <TableCell>
                        <Badge variant={item.enabled ? "default" : "secondary"}>
                          {item.enabled ? "Enabled" : "Disabled"}
                        </Badge>
                      </TableCell>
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
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>All Orders Feed</CardTitle> 
              </div>
              {pagination ? (
                <div className="rounded-full border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
                  Page {pagination.page} of {pagination.total_pages} · {pagination.total_items} total
                </div>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {ordersError ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {ordersError.message}
              </div>
            ) : isLoadingOrders ? (
              <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                Loading orders...
              </div>
            ) : orders.length ? (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cart</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => {
                      const isExpanded = expandedCartIds.includes(order.cart_id);

                      return (
                        <Fragment key={order.cart_id}>
                          <TableRow key={order.cart_id}>
                            <TableCell>
                              <div className="space-y-1">
                                <p className="font-medium">#{order.code}</p>
                                <div className="flex flex-wrap gap-2">
                                  <Badge variant="outline">Cart {order.cart_id}</Badge>
                                  <Badge variant={order.status === "checked_out" ? "default" : "secondary"}>
                                    {order.status}
                                  </Badge>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <p className="font-medium">{customerName(order.customer)}</p>
                                <p className="text-xs text-muted-foreground">
                                  {order.customer.email || order.customer.username || "No contact info"}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>{order.location?.name || "—"}</TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <Badge variant={order.payment_status === "paid" ? "default" : "secondary"}>
                                  {order.payment_status || "pending"}
                                </Badge>
                                <p className="text-xs text-muted-foreground">{order.payment_reference || "No reference"}</p>
                              </div>
                            </TableCell>
                            <TableCell>{typeof order.amount_paid === "number" ? formatCurrency(order.amount_paid) : "—"}</TableCell>
                            <TableCell>{formatDateTime(order.created_at)}</TableCell>
                            <TableCell className="text-right">
                              <Button variant="outline" size="sm" onClick={() => toggleExpanded(order.cart_id)}>
                                <span className="material-icons text-sm">
                                  {isExpanded ? "expand_less" : "expand_more"}
                                </span>
                                {isExpanded ? "Hide" : "View"} details
                              </Button>
                            </TableCell>
                          </TableRow>
                          {isExpanded ? (
                            <TableRow key={`${order.cart_id}-details`}>
                              <TableCell colSpan={7} className="bg-muted/20">
                                <div className="grid grid-cols-1 gap-4 xl:grid-cols-[320px_1fr]">
                                  <div className="space-y-4 rounded-lg border border-border bg-card p-4">
                                    <div>
                                      <p className="mb-1 text-sm text-muted-foreground">Customer</p>
                                      <p className="font-medium">{customerName(order.customer)}</p>
                                      <p className="text-sm text-muted-foreground">
                                        Telegram ID: {order.customer.telegram_id}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="mb-1 text-sm text-muted-foreground">Location</p>
                                      <p className="font-medium">{order.location?.name || "—"}</p>
                                    </div>
                                    <div>
                                      <p className="mb-1 text-sm text-muted-foreground">Referral code</p>
                                      <p className="font-medium">{order.referral_code || "—"}</p>
                                    </div>
                                    <div>
                                      <p className="mb-1 text-sm text-muted-foreground">Order note</p>
                                      <p className="font-medium">{order.user_info || "—"}</p>
                                    </div>
                                    <div>
                                      <p className="mb-1 text-sm text-muted-foreground">Payment status</p>
                                      <p className="font-medium">{order.payment_status || "—"}</p>
                                      <p className="text-sm text-muted-foreground">
                                        Paid at: {formatDateTime(order.paid_at)}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="space-y-4">
                                    {order.orders.map((group) => (
                                      <div key={group.id} className="rounded-lg border border-border bg-card p-4">
                                        <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                          <div>
                                            <h4 className="font-semibold">{group.restaurant_name}</h4>
                                            <p className="text-sm text-muted-foreground">Group #{group.id}</p>
                                          </div>
                                          <div className="flex flex-wrap gap-2">
                                            <Badge variant="outline">{group.status}</Badge>
                                            <Badge variant="outline">{group.paid_status}</Badge>
                                          </div>
                                        </div>

                                        <Table>
                                          <TableHeader>
                                            <TableRow>
                                              <TableHead>Item</TableHead>
                                              <TableHead>Qty</TableHead>
                                              <TableHead>Unit Price</TableHead>
                                              <TableHead>Total</TableHead>
                                              <TableHead>Status</TableHead>
                                            </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                            {group.items.map((item) => (
                                              <TableRow key={item.order_item_id}>
                                                <TableCell>
                                                  <div>
                                                    <p className="font-medium">{item.name}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                      Menu item #{item.menu_item_id}
                                                    </p>
                                                  </div>
                                                </TableCell>
                                                <TableCell>{item.quantity}</TableCell>
                                                <TableCell>{formatCurrency(item.unit_price)}</TableCell>
                                                <TableCell>{formatCurrency(item.line_total)}</TableCell>
                                                <TableCell>
                                                  <Badge variant="outline">{item.status}</Badge>
                                                </TableCell>
                                              </TableRow>
                                            ))}
                                          </TableBody>
                                        </Table>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                          ) : null}
                        </Fragment>
                      );
                    })}
                  </TableBody>
                </Table>

                <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">
                    Showing {orders.length} orders on this page
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                      disabled={page <= 1 || isLoadingOrders}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setPage((current) => current + 1)}
                      disabled={!!pagination && page >= pagination.total_pages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </>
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
