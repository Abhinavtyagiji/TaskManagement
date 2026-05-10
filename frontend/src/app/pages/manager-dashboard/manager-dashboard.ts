import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { Auth } from "../../services/auth";
import { UserService } from "../../services/user";
import { ManagerLeadGroup } from "../../models/models";
import { getHttpErrorMessage } from "../../utils/http-error";

@Component({
  selector: "app-manager-dashboard",
  imports: [],
  templateUrl: "./manager-dashboard.html",
  styleUrl: "./manager-dashboard.css",
})
export class ManagerDashboard implements OnInit {
  groups: ManagerLeadGroup[] = [];
  errorMessage = "";
  isLoading = true;

  constructor(
    private userService: UserService,
    private authService: Auth,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (!user || user.role !== "Manager") {
      this.router.navigate(["/tasks"]);
      return;
    }
    this.loadDashboard();
  }

  goToTasks(): void {
    this.router.navigate(["/tasks"]);
  }

  logout(): void {
    this.authService.logout();
  }

  private loadDashboard(): void {
    this.userService.getManagerDashboard().subscribe({
      next: (response) => {
        this.groups = response;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = getHttpErrorMessage(err, "Failed to load dashboard");
        this.isLoading = false;
      },
    });
  }
}
