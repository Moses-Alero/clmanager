import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUpdateRestaurant } from "@/hooks/use-restaurants";
import { useToast } from "@/hooks/use-toast";
import type { AdminRestaurant } from "@/lib/types";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export const formSchema = z.object({
  name: z.string().min(2, {
    message: "Restaurant name must be at least 2 characters.",
  }),
  image_url: z.string().url("Enter a valid image URL.").optional().or(z.literal("")),
  plate_price: z.coerce.number().min(0, {
    message: "Plate price must be zero or greater.",
  }).optional(),
  delivery_fee: z.coerce.number().min(0, {
    message: "Delivery fee must be zero or greater.",
  }).optional(),
});

export type FormData = z.infer<typeof formSchema>;

interface EditRestaurantDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  restaurant: AdminRestaurant;
}

export function EditRestaurantDialog({
  open,
  onOpenChange,
  restaurant,
}: EditRestaurantDialogProps) {
  const { toast } = useToast();
  const updateRestaurant = useUpdateRestaurant();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: restaurant.name,
      image_url: restaurant.image_url || "",
      plate_price: restaurant.plate_price ?? 0,
      delivery_fee: restaurant.delivery_fee ?? 0,
    },
  });

  useEffect(() => {
    form.reset({
      name: restaurant.name,
      image_url: restaurant.image_url || "",
      plate_price: restaurant.plate_price ?? 0,
      delivery_fee: restaurant.delivery_fee ?? 0,
    });
  }, [form, restaurant]);

  const onSubmit = async (data: FormData) => {
    try {
      await updateRestaurant.mutateAsync({
        id: restaurant.id!,
        data: {
          ...data,
          image_url: data.image_url || null,
        },
      });
      toast({
        title: "Success",
        description: "Restaurant updated successfully",
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-background border-border text-foreground sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Edit Restaurant</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Update the restaurant details.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Restaurant Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter restaurant name"
                      className="bg-muted border-border text-foreground placeholder:text-muted-foreground"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="image_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Image URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/image.jpg"
                      className="bg-muted border-border text-foreground placeholder:text-muted-foreground"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="plate_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground">Plate Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Enter plate price"
                        className="bg-muted border-border text-foreground placeholder:text-muted-foreground"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="delivery_fee"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground">Delivery Fee</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Enter delivery fee"
                        className="bg-muted border-border text-foreground placeholder:text-muted-foreground"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="border-border text-foreground"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateRestaurant.isPending}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {updateRestaurant.isPending ? "Updating..." : "Update Restaurant"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
