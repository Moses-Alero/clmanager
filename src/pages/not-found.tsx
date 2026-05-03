import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md mx-4 border-border bg-card text-card-foreground">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-3 items-start">
            <AlertCircle className="h-8 w-8 text-primary shrink-0" />
            <div>
              <h1 className="text-2xl font-bold">Page Not Found</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                The requested admin portal page does not exist.
              </p>
            </div>
          </div>

          <Link href="/">
            <Button className="mt-4 bg-primary hover:bg-primary/90 text-primary-foreground">
              Back to Choplink Admin Portal
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
