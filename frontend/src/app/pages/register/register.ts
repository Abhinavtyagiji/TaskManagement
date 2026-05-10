import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { Auth } from "../../services/auth";
import { User } from "../../models/models";
import { getHttpErrorMessage } from "../../utils/http-error";

@Component({
  selector: "app-register",
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: "./register.html",
  styleUrl: "./register.css",
})
export class Register implements OnInit {
  roles = ["Manager", "Team Lead", "Employee"];
  managers: User[] = [];
  teamLeads: User[] = [];
  errorMessage = "";
  isSubmitting = false;
  registerForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      username: ["", [Validators.required, Validators.minLength(2)]],
      email: ["", [Validators.required, Validators.email]],
      password: ["", [Validators.required, Validators.minLength(6)]],
      role: ["Employee", Validators.required],
      managerId: [""],
      teamLeadId: [""],
    });
  }

  ngOnInit(): void {
    this.fetchRegisterOptions();
    this.registerForm.controls["role"].valueChanges.subscribe((value) => {
      if (value === "Team Lead") {
        this.registerForm.controls["teamLeadId"].setValue("");
      } else if (value === "Employee") {
        this.registerForm.controls["managerId"].setValue("");
      } else {
        this.registerForm.controls["managerId"].setValue("");
        this.registerForm.controls["teamLeadId"].setValue("");
      }
    });
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = "";

    const formValue = this.registerForm.getRawValue();
    const payload: {
      username: string;
      email: string;
      password: string;
      role: string;
      managerId?: string;
      teamLeadId?: string;
    } = {
      username: formValue.username || "",
      email: formValue.email || "",
      password: formValue.password || "",
      role: formValue.role || "Employee",
    };

    if (payload.role === "Team Lead" && formValue.managerId) {
      payload.managerId = formValue.managerId;
    }

    if (payload.role === "Employee" && formValue.teamLeadId) {
      payload.teamLeadId = formValue.teamLeadId;
    }

    this.authService.register(payload).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(["/tasks"]);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = getHttpErrorMessage(err, "Registration failed");
      },
    });
  }

  private fetchRegisterOptions(): void {
    this.authService.getRegistrationOptions().subscribe({
      next: (response) => {
        this.managers = response.managers;
        this.teamLeads = response.teamLeads;
        this.errorMessage = "";
      },
      error: (err) => {
        this.errorMessage = getHttpErrorMessage(err, "Unable to load role options. Please refresh.");
      },
    });
  }
}
