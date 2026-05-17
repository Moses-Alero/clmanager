import { useMemo, useState } from "react";
import { useParams, Link } from "wouter";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { AddMenuItemDialog } from "@/components/menu/add-menu-item-dialog";
import { MenuFilters } from "@/components/menu/menu-filters";
import { DeliveryOverridesCard } from "@/components/menu/delivery-overrides-card";
import { useRestaurant } from "@/hooks/use-restaurants";
import { useMenuItems } from "@/hooks/use-menu-items";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { type AdminMenuItem, type MenuItemFilters } from "@/lib/types";
import { AppShell } from "@/components/layout/app-shell";
import { formatCurrency } from "@/lib/utils";

export default function RestaurantMenu() {
  const { id } = useParams<{ id: string }>();
  const restaurantId = Number(id);

  const [filters, setFilters] = useState<MenuItemFilters>({
    search: "",
    dishType: "all",
    status: "all",
  });

  const {
    data: restaurant,
    isLoading: isLoadingRestaurant,
    error: restaurantError,
  } = useRestaurant(restaurantId);
  const { data: menuData, isLoading: isLoadingMenu, error: menuError } = useMenuItems(restaurantId);

  const filteredMenuItems = useMemo(() => {
    if (!menuData?.result) return [];

    return menuData.result.filter((item) => {
      const matchesSearch =
        filters.search === "" || item.name.toLowerCase().includes(filters.search.toLowerCase());

      const matchesDishType =
        filters.dishType === "all" || item.dish_type === filters.dishType;

      const matchesStatus = filters.status === "all" || item.status === filters.status;

      return matchesSearch && matchesDishType && matchesStatus;
    });
  }, [menuData, filters]);

  const menuItemsByType = useMemo(() => {
    const groupedItems: Record<string, AdminMenuItem[]> = {
      main: [],
      side: [],
      chicken: [],
      drink: [],
    };

    filteredMenuItems.forEach((item) => {
      const type = item.dish_type || "main";
      if (groupedItems[type]) {
        groupedItems[type].push(item);
      } else {
        groupedItems.main.push(item);
      }
    });

    return groupedItems;
  }, [filteredMenuItems]);

  const isLoading = isLoadingRestaurant || isLoadingMenu;

  const handleFilterChange = (newFilters: MenuItemFilters) => {
    setFilters(newFilters);
  };

  return (
    <AppShell
      title={restaurant ? `${restaurant.name} Menu` : "Restaurant Menu"}
      description="Manage menu items and per-location delivery overrides"
      actions={!isLoading && restaurant ? <AddMenuItemDialog restaurantId={restaurantId} /> : undefined}
    >
      <div className="mb-4">
        <Link href="/">
          <Button variant="outline" className="border-border text-foreground">
            <span className="material-icons mr-2 text-sm">arrow_back</span>
            Back to Restaurants
          </Button>
        </Link>
      </div>

      {restaurantError ? (
        <div className="p-8 text-center rounded-lg border border-destructive/30 bg-destructive/10 mb-6">
          <p className="text-destructive mb-2 font-medium">Restaurant not found</p>
          <p className="text-muted-foreground">{restaurantError.message}</p>
        </div>
      ) : null}

      {restaurant ? (
        <div className="mb-8 space-y-4">
          {restaurant.is_active === false ? (
            <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-200">
              This restaurant is currently inactive and hidden from customer-facing surfaces.
            </div>
          ) : null}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground mb-1">Plate price</p>
            <p className="text-xl font-semibold">
              {typeof restaurant.plate_price === "number"
                ? formatCurrency(restaurant.plate_price)
                : "—"}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground mb-1">Default delivery fee</p>
            <p className="text-xl font-semibold">
              {typeof restaurant.delivery_fee === "number"
                ? formatCurrency(restaurant.delivery_fee)
                : "—"}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground mb-1">Total menu items</p>
            <p className="text-xl font-semibold">{restaurant.total_menu_items ?? menuData?.result.length ?? 0}</p>
          </div>
        </div>
        </div>
      ) : null}

      {!restaurantError && restaurant ? (
        <DeliveryOverridesCard
          restaurantId={restaurantId}
          defaultDeliveryFee={restaurant.delivery_fee}
        />
      ) : null}

      {!isLoading && <MenuFilters filters={filters} onFilterChange={handleFilterChange} />}

      {isLoading ? (
        <div className="space-y-8">
          <div>
            <Skeleton className="h-6 w-40 mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-card rounded-lg overflow-hidden shadow-md border border-border">
                  <Skeleton className="h-48 w-full" />
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <Skeleton className="h-6 w-1/2" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                    <Skeleton className="h-20 w-full mb-4" />
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-4 w-1/4" />
                      <Skeleton className="h-8 w-24" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : menuError ? (
        <div className="p-8 text-center rounded-lg border border-destructive/30 bg-destructive/10">
          <p className="text-destructive mb-2 font-medium">Error loading menu items</p>
          <p className="text-muted-foreground">{menuError.message}</p>
        </div>
      ) : filteredMenuItems.length === 0 ? (
        <div className="p-8 text-center rounded-lg border border-dashed border-border bg-card/50">
          <p className="text-xl mb-2">No menu items found</p>
          <p className="text-muted-foreground mb-4">
            {filters.search || filters.dishType !== "all" || filters.status !== "all"
              ? "No items match your filters. Try adjusting your search criteria."
              : "Get started by adding your first menu item"}
          </p>
          {filters.search || filters.dishType !== "all" || filters.status !== "all" ? (
            <Button
              variant="outline"
              onClick={() => setFilters({ search: "", dishType: "all", status: "all" })}
            >
              Clear Filters
            </Button>
          ) : (
            <AddMenuItemDialog restaurantId={restaurantId} />
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {menuItemsByType.main.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <span className="material-icons mr-2 text-primary">restaurant</span>
                Main Dishes
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItemsByType.main.map((item) => (
                  <MenuItemCard key={item.id} menuItem={item} restaurantId={restaurantId} />
                ))}
              </div>
            </div>
          )}

          {menuItemsByType.side.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <span className="material-icons mr-2 text-primary">lunch_dining</span>
                Side Dishes
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItemsByType.side.map((item) => (
                  <MenuItemCard key={item.id} menuItem={item} restaurantId={restaurantId} />
                ))}
              </div>
            </div>
          )}

          {menuItemsByType.chicken.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <span className="material-icons mr-2 text-primary">set_meal</span>
                Chicken
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItemsByType.chicken.map((item) => (
                  <MenuItemCard key={item.id} menuItem={item} restaurantId={restaurantId} />
                ))}
              </div>
            </div>
          )}

          {menuItemsByType.drink.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <span className="material-icons mr-2 text-primary">local_bar</span>
                Drinks
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItemsByType.drink.map((item) => (
                  <MenuItemCard key={item.id} menuItem={item} restaurantId={restaurantId} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
