import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useDeleteRestaurantLocationPrice,
  useLocations,
  useRestaurantLocationPrices,
  useUpsertRestaurantLocationPrice,
} from "@/hooks/use-locations";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";

interface DeliveryOverridesCardProps {
  restaurantId: number;
  defaultDeliveryFee?: number | null;
}

export function DeliveryOverridesCard({
  restaurantId,
  defaultDeliveryFee,
}: DeliveryOverridesCardProps) {
  const { data: locationsData, isLoading: isLoadingLocations, error: locationsError } = useLocations();
  const {
    data: overridesData,
    isLoading: isLoadingOverrides,
    error: overridesError,
  } = useRestaurantLocationPrices(restaurantId);
  const upsertPrice = useUpsertRestaurantLocationPrice();
  const deletePrice = useDeleteRestaurantLocationPrice();
  const { toast } = useToast();

  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [price, setPrice] = useState("");

  const existingOverrides = overridesData?.result ?? [];
  const locations = locationsData?.result ?? [];

  const overrideMap = useMemo(
    () => new Map(existingOverrides.map((item) => [String(item.location_id), item])),
    [existingOverrides]
  );

  const handleSubmit = async () => {
    if (!selectedLocationId || !price) {
      toast({
        title: "Missing information",
        description: "Select a location and enter a delivery price.",
        variant: "destructive",
      });
      return;
    }

    try {
      await upsertPrice.mutateAsync({
        restaurant_id: restaurantId,
        location_id: Number(selectedLocationId),
        price: Number(price),
      });
      toast({
        title: "Success",
        description: "Delivery override saved successfully",
      });
      setSelectedLocationId("");
      setPrice("");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save override",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (locationId: number) => {
    try {
      await deletePrice.mutateAsync({ restaurantId, locationId });
      toast({
        title: "Success",
        description: "Override removed successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to remove override",
        variant: "destructive",
      });
    }
  };

  const handleLocationChange = (value: string) => {
    setSelectedLocationId(value);
    const existing = overrideMap.get(value);
    setPrice(existing ? String(existing.price) : "");
  };

  return (
    <Card className="border-border bg-card mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <span className="material-icons text-primary">local_shipping</span>
          Delivery Overrides
        </CardTitle>
        <CardDescription>
          Manage restaurant-to-location delivery fees. Default fee: {typeof defaultDeliveryFee === "number" ? formatCurrency(defaultDeliveryFee) : "—"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_200px_auto] gap-4">
          <div>
            <label className="block text-sm text-muted-foreground mb-2">Location</label>
            <Select value={selectedLocationId} onValueChange={handleLocationChange}>
              <SelectTrigger className="bg-muted border-border text-foreground">
                <SelectValue placeholder="Select location" />
              </SelectTrigger>
              <SelectContent className="bg-background border-border">
                {locations.map((location) => (
                  <SelectItem key={location.id} value={String(location.id)}>
                    {location.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm text-muted-foreground mb-2">Override price</label>
            <Input
              type="number"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="1500"
              className="bg-muted border-border"
            />
          </div>
          <div className="flex items-end">
            <Button
              onClick={handleSubmit}
              disabled={upsertPrice.isPending || isLoadingLocations}
              className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {upsertPrice.isPending ? "Saving..." : "Save Override"}
            </Button>
          </div>
        </div>

        {locationsError || overridesError ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            {locationsError?.message || overridesError?.message}
          </div>
        ) : null}

        {isLoadingLocations || isLoadingOverrides ? (
          <div className="rounded-lg border border-border bg-muted/20 p-4 text-sm text-muted-foreground">
            Loading delivery override data...
          </div>
        ) : existingOverrides.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Location</TableHead>
                <TableHead>Override Price</TableHead>
                <TableHead>Fallback</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {existingOverrides.map((override) => (
                <TableRow key={override.id}>
                  <TableCell>{override.location?.name ?? `Location ${override.location_id}`}</TableCell>
                  <TableCell>{formatCurrency(override.price)}</TableCell>
                  <TableCell>
                    {typeof defaultDeliveryFee === "number" ? formatCurrency(defaultDeliveryFee) : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-destructive/30 text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(override.location_id)}
                      disabled={deletePrice.isPending}
                    >
                      Remove
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
            No delivery overrides yet. Customers will fall back to the restaurant default delivery fee.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
