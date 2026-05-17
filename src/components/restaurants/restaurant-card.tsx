import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { AdminRestaurant } from "@/lib/types";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteRestaurant, useUpdateRestaurantStatus } from "@/hooks/use-restaurants";
import { useToast } from "@/hooks/use-toast";
import { EditRestaurantDialog } from "./edit-restaurant-dialog";
import { formatCurrency } from "@/lib/utils";

interface RestaurantCardProps {
  restaurant: AdminRestaurant;
}

const fallbackImage =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&h=400&q=80";

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const deleteRestaurant = useDeleteRestaurant();
  const updateRestaurantStatus = useUpdateRestaurantStatus();
  const { toast } = useToast();

  const isActive = restaurant.is_active !== false;
  const supportsFractionalQuantity = restaurant.supports_fractional_quantity === true;

  const handleDelete = async () => {
    if (!restaurant.id) return;

    try {
      await deleteRestaurant.mutateAsync(restaurant.id);
      toast({
        title: "Success",
        description: "Restaurant deleted successfully",
      });
      setIsDeleteDialogOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to delete restaurant",
        variant: "destructive",
      });
    }
  };

  const handleStatusToggle = async () => {
    if (!restaurant.id) return;

    try {
      await updateRestaurantStatus.mutateAsync({
        id: restaurant.id,
        data: { is_active: !isActive },
      });
      toast({
        title: "Success",
        description: `Restaurant marked as ${!isActive ? "active" : "inactive"}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to update restaurant status",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Card className="overflow-hidden rounded-lg border-border bg-card shadow-md card-hover">
        <div className="relative h-48">
          <img
            src={restaurant.image_url || fallbackImage}
            alt={restaurant.name}
            className={`h-full w-full object-cover ${isActive ? "" : "grayscale"}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          <div className="absolute bottom-0 left-0 flex flex-wrap gap-2 p-4">
            <Badge variant={isActive ? "default" : "secondary"}>
              {isActive ? "Active" : "Inactive"}
            </Badge>
            {typeof restaurant.total_menu_items === "number" ? (
              <Badge variant="outline" className="border-border bg-background/80 text-foreground">
                {restaurant.total_menu_items} items
              </Badge>
            ) : null}
            {supportsFractionalQuantity ? (
              <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                Fractional qty
              </Badge>
            ) : null}
          </div>
          <div className="absolute right-2 top-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 rounded-full bg-background/60 p-0 hover:bg-background/80"
                >
                  <span className="material-icons text-white">more_vert</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="border-border bg-card">
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => setIsEditDialogOpen(true)}
                >
                  <span className="material-icons mr-2 text-primary text-sm">edit</span>
                  Edit Restaurant
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={handleStatusToggle}
                  disabled={updateRestaurantStatus.isPending}
                >
                  <span
                    className={`material-icons mr-2 text-lg ${isActive ? "text-primary" : "text-muted-foreground"}`}
                  >
                    {isActive ? "toggle_on" : "toggle_off"}
                  </span>
                  {isActive ? "Mark Inactive" : "Mark Active"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={() => setIsDeleteDialogOpen(true)}
                >
                  <span className="material-icons mr-2 text-destructive text-sm">delete</span>
                  Delete Restaurant
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <CardContent className="space-y-4 p-4">
          <div>
            <h3 className="mb-2 text-xl font-semibold">{restaurant.name}</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="mb-1 text-muted-foreground">Plate price</p>
                <p className="font-medium">
                  {typeof restaurant.plate_price === "number"
                    ? formatCurrency(restaurant.plate_price)
                    : "—"}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="mb-1 text-muted-foreground">Delivery fee</p>
                <p className="font-medium">
                  {typeof restaurant.delivery_fee === "number"
                    ? formatCurrency(restaurant.delivery_fee)
                    : "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <Link href={`/restaurants/${restaurant.id}/menu`}>
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <span className="material-icons mr-1 text-sm">menu_book</span>
                View Menu
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {restaurant.id ? (
        <EditRestaurantDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          restaurant={restaurant}
        />
      ) : null}

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="border-border bg-background">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Restaurant</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete “{restaurant.name}”? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteRestaurant.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
