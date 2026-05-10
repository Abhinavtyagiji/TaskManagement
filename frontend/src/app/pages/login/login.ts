import { Component } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { Auth } from "../../services/auth";
import { getHttpErrorMessage } from "../../utils/http-error";

@Component({
  selector: "app-login",
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: "./login.html",
  styleUrl: "./login.css",
})
export class Login {
  errorMessage = "";
  isSubmitting = false;
  loginForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ["", [Validators.required, Validators.email]],
      password: ["", [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.errorMessage = "";
    this.isSubmitting = true;

    this.authService.login(this.loginForm.getRawValue() as { email: string; password: string }).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        if (response.user.role === "Manager") {
          this.router.navigate(["/manager-dashboard"]);
          return;
        }
        this.router.navigate(["/tasks"]);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = getHttpErrorMessage(err, "Login failed");
      },
    });
  }
}
