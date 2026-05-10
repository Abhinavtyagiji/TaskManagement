import { Routes } from "@angular/router";
import { Login } from "./pages/login/login";
import { Register } from "./pages/register/register";
import { Tasks } from "./pages/tasks/tasks";
import { ManagerDashboard } from "./pages/manager-dashboard/manager-dashboard";
import { authGuard } from "./guards/auth-guard";

export const routes: Routes = [
  { path: "", redirectTo: "login", pathMatch: "full" },
  { path: "login", component: Login },
  { path: "register", component: Register },
  { path: "tasks", component: Tasks, canActivate: [authGuard] },
  {
    path: "manager-dashboard",
    component: ManagerDashboard,
    canActivate: [authGuard],
  },
  { path: "**", redirectTo: "login" },
];
