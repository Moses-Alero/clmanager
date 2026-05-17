import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { RestaurantCard } from "@/components/restaurants/restaurant-card";
import { AddRestaurantDialog } from "@/components/restaurants/add-restaurant-dialog";
import { useRestaurants } from "@/hooks/use-restaurants";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const filters = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
] as const;

export default function Restaurants() {
  const { data, isLoading, error } = useRestaurants();
  const [statusFilter, setStatusFilter] = useState<(typeof filters)[number]["value"]>("all");

  const filteredRestaurants = useMemo(() => {
    const restaurants = data?.result ?? [];

    if (statusFilter === "active") {
      return restaurants.filter((restaurant) => restaurant.is_active !== false);
    }

    if (statusFilter === "inactive") {
      return restaurants.filter((restaurant) => restaurant.is_active === false);
    }

    return restaurants;
  }, [data, statusFilter]);

  return (
    <AppShell
      title="Restaurants"
      description="Manage restaurant listings, visibility, pricing and catalog access"
      actions={<AddRestaurantDialog />}
    >
      {!isLoading && !error && data?.result ? (
        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Button
              key={filter.value}
              variant={statusFilter === filter.value ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(filter.value)}
              className={statusFilter === filter.value ? "" : "border-border text-foreground"}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="overflow-hidden rounded-lg border border-border bg-card shadow-md">
              <Skeleton className="h-48 w-full" />
              <div className="p-4">
                <Skeleton className="mb-2 h-6 w-3/4" />
                <Skeleton className="mb-4 h-20 w-full" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-8 w-24" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-8 text-center">
          <p className="mb-2 font-medium text-destructive">Error loading restaurants</p>
          <p className="text-muted-foreground">
            {error instanceof Error ? error.message : "An unexpected error occurred"}
          </p>
        </div>
      ) : filteredRestaurants.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredRestaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border bg-card/50 p-8 text-center">
          <p className="mb-2 text-xl">
            {statusFilter === "all" ? "No restaurants found" : `No ${statusFilter} restaurants found`}
          </p>
          <p className="mb-4 text-muted-foreground">
            {statusFilter === "all"
              ? "Get started by adding your first restaurant."
              : "Try changing the filter or update a restaurant's visibility."}
          </p>
          {statusFilter === "all" ? (
            <AddRestaurantDialog />
          ) : (
            <Button variant="outline" onClick={() => setStatusFilter("all")}>
              Show All Restaurants
            </Button>
          )}
        </div>
      )}
    </AppShell>
  );
}
