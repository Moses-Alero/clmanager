import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateRestaurant } from "@/hooks/use-restaurants";
import { useToast } from "@/hooks/use-toast";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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

export function AddRestaurantDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createRestaurant = useCreateRestaurant();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      image_url: "",
      plate_price: 0,
      delivery_fee: 0,
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await createRestaurant.mutateAsync({
        ...data,
        image_url: data.image_url || null,
      });
      toast({
        title: "Success",
        description: "Restaurant created successfully",
      });
      form.reset();
      setOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-200 w-full sm:w-auto flex items-center justify-center">
          <span className="material-icons mr-2">add</span>
          <span>Add Restaurant</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-background border-border text-foreground sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Add New Restaurant</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Fill in the core restaurant details for the admin catalog.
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
                onClick={() => setOpen(false)}
                className="border-border text-foreground"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createRestaurant.isPending}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {createRestaurant.isPending ? "Creating..." : "Create Restaurant"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
