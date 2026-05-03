import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { useDeleteRestaurant } from "@/hooks/use-restaurants";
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
  const { toast } = useToast();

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

  return (
    <>
      <Card className="bg-card rounded-lg overflow-hidden shadow-md card-hover border-border">
        <div className="relative h-48">
          <img
            src={restaurant.image_url || fallbackImage}
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent"></div>
          <div className="absolute bottom-0 left-0 p-4 flex gap-2 flex-wrap">
            <span className="bg-primary text-primary-foreground text-xs font-semibold px-2 py-1 rounded-full">
              Active
            </span>
            {typeof restaurant.total_menu_items === "number" ? (
              <span className="bg-background/80 text-foreground text-xs font-medium px-2 py-1 rounded-full border border-border">
                {restaurant.total_menu_items} items
              </span>
            ) : null}
          </div>
          <div className="absolute top-2 right-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-0 h-8 w-8 rounded-full bg-background/60 hover:bg-background/80"
                >
                  <span className="material-icons text-white">more_vert</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card border-border">
                <DropdownMenuItem
                  className="flex items-center cursor-pointer"
                  onClick={() => setIsEditDialogOpen(true)}
                >
                  <span className="material-icons mr-2 text-primary text-sm">edit</span>
                  Edit Restaurant
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="flex items-center cursor-pointer text-destructive focus:text-destructive"
                  onClick={() => setIsDeleteDialogOpen(true)}
                >
                  <span className="material-icons mr-2 text-destructive text-sm">delete</span>
                  Delete Restaurant
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <CardContent className="p-4 space-y-4">
          <div>
            <h3 className="text-xl font-semibold mb-2">{restaurant.name}</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-muted-foreground mb-1">Plate price</p>
                <p className="font-medium">
                  {typeof restaurant.plate_price === "number"
                    ? formatCurrency(restaurant.plate_price)
                    : "—"}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-muted-foreground mb-1">Delivery fee</p>
                <p className="font-medium">
                  {typeof restaurant.delivery_fee === "number"
                    ? formatCurrency(restaurant.delivery_fee)
                    : "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground text-sm">Manage menu and delivery overrides</span>
            <Link href={`/restaurants/${restaurant.id}/menu`}>
              <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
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
        <AlertDialogContent className="bg-background border-border">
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
