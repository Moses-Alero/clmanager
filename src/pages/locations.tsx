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
import { useRestaurants } from "@/hooks/use-restaurants";
import {
  useCreateLocation,
  useDeleteLocation,
  useLocations,
  useRestaurantLocationPrices,
  useUpsertRestaurantLocationPrice,
} from "@/hooks/use-locations";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EditLocationDialog } from "@/components/locations/edit-location-dialog";
import type { Location } from "@/lib/types";

export default function LocationsPage() {
  const { data, isLoading, error } = useLocations();
  const { data: restaurantsData } = useRestaurants();
  const { toast } = useToast();
  const createLocation = useCreateLocation();
  const deleteLocation = useDeleteLocation();
  const upsertPrice = useUpsertRestaurantLocationPrice();

  const [locationName, setLocationName] = useState("");
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState("");
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [overridePrice, setOverridePrice] = useState("");

  const selectedRestaurant = useMemo(
    () => restaurantsData?.result.find((item) => String(item.id) === selectedRestaurantId),
    [restaurantsData, selectedRestaurantId]
  );

  const {
    data: pricesData,
    isLoading: isLoadingPrices,
    error: pricesError,
  } = useRestaurantLocationPrices(Number(selectedRestaurantId || 0));

  const handleCreateLocation = async () => {
    if (!locationName.trim()) {
      toast({
        title: "Missing name",
        description: "Enter a location name.",
        variant: "destructive",
      });
      return;
    }

    try {
      await createLocation.mutateAsync({ name: locationName.trim() });
      toast({ title: "Success", description: "Location created successfully" });
      setLocationName("");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create location",
        variant: "destructive",
      });
    }
  };

  const handleDeleteLocation = async (id: number) => {
    try {
      await deleteLocation.mutateAsync(id);
      toast({ title: "Success", description: "Location deleted successfully" });
      if (selectedLocationId === String(id)) {
        setSelectedLocationId("");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete location",
        variant: "destructive",
      });
    }
  };

  const handleSaveOverride = async () => {
    if (!selectedRestaurantId || !selectedLocationId || !overridePrice) {
      toast({
        title: "Missing fields",
        description: "Select a restaurant, location and price.",
        variant: "destructive",
      });
      return;
    }

    try {
      await upsertPrice.mutateAsync({
        restaurant_id: Number(selectedRestaurantId),
        location_id: Number(selectedLocationId),
        price: Number(overridePrice),
      });
      toast({ title: "Success", description: "Delivery override saved successfully" });
      setSelectedLocationId("");
      setOverridePrice("");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save override",
        variant: "destructive",
      });
    }
  };

  return (
    <AppShell
      title="Locations"
      description="Manage predefined delivery locations and assign restaurant-specific delivery overrides"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_1fr] gap-6">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle>Predefined Locations</CardTitle>
            <CardDescription>Create fixed customer-selectable delivery locations.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                value={locationName}
                onChange={(event) => setLocationName(event.target.value)}
                placeholder="e.g. Lekki Phase 1"
                className="bg-muted border-border"
              />
              <Button
                onClick={handleCreateLocation}
                disabled={createLocation.isPending}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {createLocation.isPending ? "Creating..." : "Add Location"}
              </Button>
            </div>

            {error ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {error.message}
              </div>
            ) : isLoading ? (
              <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                Loading locations...
              </div>
            ) : data?.result.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.result.map((location) => (
                    <TableRow key={location.id}>
                      <TableCell>{location.id}</TableCell>
                      <TableCell>{location.name}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingLocation(location);
                              setIsEditDialogOpen(true);
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-destructive/30 text-destructive hover:bg-destructive/10"
                            onClick={() => handleDeleteLocation(location.id)}
                            disabled={deleteLocation.isPending}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                No locations found yet.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle>Restaurant Delivery Overrides</CardTitle>
            <CardDescription>
              Apply per-location delivery prices that override the restaurant default fee.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm text-muted-foreground mb-2">Restaurant</label>
                <Select value={selectedRestaurantId} onValueChange={setSelectedRestaurantId}>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue placeholder="Select restaurant" />
                  </SelectTrigger>
                  <SelectContent className="bg-background border-border">
                    {restaurantsData?.result.map((restaurant) => (
                      <SelectItem key={restaurant.id} value={String(restaurant.id)}>
                        {restaurant.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm text-muted-foreground mb-2">Location</label>
                <Select value={selectedLocationId} onValueChange={setSelectedLocationId}>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent className="bg-background border-border">
                    {data?.result.map((location) => (
                      <SelectItem key={location.id} value={String(location.id)}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm text-muted-foreground mb-2">Override Price</label>
                <Input
                  value={overridePrice}
                  onChange={(event) => setOverridePrice(event.target.value)}
                  type="number"
                  placeholder="1500"
                  className="bg-muted border-border"
                />
              </div>

              <Button
                onClick={handleSaveOverride}
                disabled={upsertPrice.isPending}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {upsertPrice.isPending ? "Saving..." : "Save Override"}
              </Button>
            </div>

            {selectedRestaurant ? (
              <div className="rounded-lg border border-border bg-muted/20 p-4 text-sm">
                <span className="text-muted-foreground">Default delivery fee: </span>
                <span className="font-medium">
                  {typeof selectedRestaurant.delivery_fee === "number"
                    ? formatCurrency(selectedRestaurant.delivery_fee)
                    : "—"}
                </span>
              </div>
            ) : null}

            {pricesError ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {pricesError.message}
              </div>
            ) : !selectedRestaurantId ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                Select a restaurant to view its delivery overrides.
              </div>
            ) : isLoadingPrices ? (
              <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                Loading delivery overrides...
              </div>
            ) : pricesData?.result.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Location</TableHead>
                    <TableHead>Override Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pricesData.result.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.location?.name ?? item.location_id}</TableCell>
                      <TableCell>{formatCurrency(item.price)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                No overrides found for this restaurant.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      <EditLocationDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        location={editingLocation}
      />
    </AppShell>
  );
}
