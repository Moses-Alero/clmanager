import { AppShell } from "@/components/layout/app-shell";
import { RestaurantCard } from "@/components/restaurants/restaurant-card";
import { AddRestaurantDialog } from "@/components/restaurants/add-restaurant-dialog";
import { useRestaurants } from "@/hooks/use-restaurants";
import { Skeleton } from "@/components/ui/skeleton";

export default function Restaurants() {
  const { data, isLoading, error } = useRestaurants();

  return (
    <AppShell
      title="Restaurants"
      description="Manage restaurant listings, pricing and catalog access"
      actions={<AddRestaurantDialog />}
    >
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card rounded-lg overflow-hidden shadow-md border border-border">
              <Skeleton className="h-48 w-full" />
              <div className="p-4">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-20 w-full mb-4" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-8 w-24" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-8 text-center rounded-lg border border-destructive/30 bg-destructive/10">
          <p className="text-destructive mb-2 font-medium">Error loading restaurants</p>
          <p className="text-muted-foreground">
            {error instanceof Error ? error.message : "An unexpected error occurred"}
          </p>
        </div>
      ) : data?.result && data.result.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.result.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      ) : (
        <div className="p-8 text-center rounded-lg border border-dashed border-border bg-card/50">
          <p className="text-xl mb-2">No restaurants found</p>
          <p className="text-muted-foreground mb-4">
            Get started by adding your first restaurant.
          </p>
          <AddRestaurantDialog />
        </div>
      )}
    </AppShell>
  );
}
