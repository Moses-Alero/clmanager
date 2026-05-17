import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useUpdateMenuItem, useDeleteMenuItem } from "@/hooks/use-menu-items";
import type { AdminMenuItem } from "@/lib/types";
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
import { formatCurrency } from "@/lib/utils";
import { EditMenuItemDialog } from "./add-menu-item-dialog";

interface MenuItemCardProps {
  menuItem: AdminMenuItem;
  restaurantId: number;
}

export function MenuItemCard({ menuItem, restaurantId }: MenuItemCardProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const { toast } = useToast();
  const updateMenuItem = useUpdateMenuItem();
  const deleteMenuItem = useDeleteMenuItem();

  const isAvailable = menuItem.status === "available";

  const toggleAvailability = async () => {
    try {
      await updateMenuItem.mutateAsync({
        id: menuItem.id!,
        restaurantId,
        data: {
          ...menuItem,
          status: isAvailable ? "unavailable" : "available",
        },
      });

      toast({
        title: "Success",
        description: `Item marked as ${isAvailable ? "unavailable" : "available"}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to update item status",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMenuItem.mutateAsync({
        id: menuItem.id!,
        restaurantId,
      });

      toast({
        title: "Success",
        description: "Menu item deleted successfully",
      });

      setIsDeleteDialogOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to delete menu item",
        variant: "destructive",
      });
    }
  };

  const getMenuItemImage = () => {
    if (menuItem.image_url) return menuItem.image_url;

    switch (menuItem.dish_type) {
      case "main":
        return "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&h=400&q=80";
      case "side":
        return "https://potatorolls.com/wp-content/uploads/2020/06/Summer-Food-Drink-Pairing.jpg";
      case "chicken":
        return "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=800&h=400&q=80";
      case "drink":
        return "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&h=400&q=80";
      default:
        return "https://images.unsplash.com/photo-1546241072-48010ad2862c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&h=400&q=80";
    }
  };

  return (
    <>
      <Card className="bg-card rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all duration-300">
        <div className="relative h-48">
          <img
            src={getMenuItemImage()}
            alt={menuItem.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent"></div>
          <div className="absolute top-0 right-0 p-2">
            <span
              className={`${isAvailable ? "bg-primary" : "bg-destructive"} text-white text-xs font-semibold px-2 py-1 rounded-full`}
            >
              {isAvailable ? "Available" : "Unavailable"}
            </span>
          </div>
        </div>
        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-2 gap-3">
            <div>
              <h4 className="text-lg font-semibold">{menuItem.name}</h4>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mt-1">
                {menuItem.dish_type || "main"}
              </p>
            </div>
            <span className="text-primary font-medium whitespace-nowrap">
              {formatCurrency(menuItem.price ?? 0)}
            </span>
          </div>
          <div className="mb-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-muted-foreground mb-1">Max portions</p>
              <p className="font-medium">{menuItem.max_portion ?? "—"}</p>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-muted-foreground mb-1">Status</p>
              <p className="font-medium">{isAvailable ? "Available" : "Unavailable"}</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm">Admin menu item controls</span>
            <div className="flex space-x-2">
              <div
                className="flex items-center cursor-pointer rounded-full border border-border bg-muted/30 px-2.5 py-1.5"
                onClick={toggleAvailability}
              >
                <span
                  className={`material-icons mr-2 text-xl ${isAvailable ? "text-primary" : "text-muted-foreground"}`}
                >
                  {isAvailable ? "toggle_on" : "toggle_off"}
                </span>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-11 w-11">
                    <span className="material-icons text-[22px] text-muted-foreground hover:text-foreground">edit</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-card border-border">
                  <DropdownMenuItem
                    className="flex items-center cursor-pointer"
                    onClick={() => setIsEditDialogOpen(true)}
                  >
                    <span className="material-icons mr-2 text-secondary text-lg">edit</span>
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="flex items-center cursor-pointer"
                    onClick={() => setIsDeleteDialogOpen(true)}
                  >
                    <span className="material-icons mr-2 text-destructive text-lg">delete</span>
                    Delete
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="flex items-center cursor-pointer"
                    onClick={toggleAvailability}
                  >
                    <span
                      className={`material-icons mr-2 text-lg ${isAvailable ? "text-primary" : "text-muted-foreground"}`}
                    >
                      {isAvailable ? "toggle_on" : "toggle_off"}
                    </span>
                    {isAvailable ? "Mark Unavailable" : "Mark Available"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="bg-background border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Menu Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{menuItem.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMenuItem.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <EditMenuItemDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        menuItem={menuItem}
        restaurantId={restaurantId}
      />
    </>
  );
}
