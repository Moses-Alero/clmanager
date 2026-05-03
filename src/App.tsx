import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Restaurants from "@/pages/restaurants";
import RestaurantMenu from "@/pages/restaurant-menu";
import LocationsPage from "@/pages/locations";
import ReferralsPage from "@/pages/referrals";
import ReportsPage from "@/pages/reports";
import { ThemeProvider } from "@/components/theme-provider";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Restaurants} />
      <Route path="/restaurants/:id/menu" component={RestaurantMenu} />
      <Route path="/locations" component={LocationsPage} />
      <Route path="/referrals" component={ReferralsPage} />
      <Route path="/reports" component={ReportsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
