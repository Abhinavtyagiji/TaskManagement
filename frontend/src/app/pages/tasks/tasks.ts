import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { Auth } from "../../services/auth";
import { Task } from "../../services/task";
import { UserService } from "../../services/user";
import { TaskItem, User } from "../../models/models";
import { getHttpErrorMessage } from "../../utils/http-error";

@Component({
  selector: "app-tasks",
  imports: [ReactiveFormsModule],
  templateUrl: "./tasks.html",
  styleUrl: "./tasks.css",
})
export class Tasks implements OnInit {
  currentUser: User | null = null;
  tasks: TaskItem[] = [];
  assignableUsers: User[] = [];
  isLoading = false;
  isSubmitting = false;
  errorMessage = "";
  selectedFilter = "";
  editingTaskId = "";

  taskForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private taskService: Task,
    private userService: UserService,
    private router: Router
  ) {
    this.taskForm = this.fb.group({
      title: ["", [Validators.required, Validators.minLength(2)]],
      description: [""],
      status: ["pending", Validators.required],
      assignedTo: [""],
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.router.navigate(["/login"]);
      return;
    }
    this.fetchAssignableUsers();
    this.fetchTasks();
  }

  fetchTasks(): void {
    this.isLoading = true;
    this.taskService.getTasks(this.selectedFilter).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.isLoading = false;
        this.errorMessage = "";
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = getHttpErrorMessage(err, "Could not fetch tasks");
      },
    });
  }

  onFilterChange(value: string): void {
    this.selectedFilter = value;
    this.fetchTasks();
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const payload = this.taskForm.getRawValue();
    this.isSubmitting = true;
    this.errorMessage = "";

    if (this.editingTaskId) {
      this.taskService.updateTask(this.editingTaskId, payload as any).subscribe({
        next: () => this.afterSave(),
        error: (err) => this.onHttpError(err, "Task update failed"),
      });
    } else {
      this.taskService.createTask(payload as any).subscribe({
        next: () => this.afterSave(),
        error: (err) => this.onHttpError(err, "Task creation failed"),
      });
    }
  }

  onEdit(task: TaskItem): void {
    this.editingTaskId = task._id;
    this.taskForm.patchValue({
      title: task.title,
      description: task.description,
      status: task.status,
      assignedTo: task.assignedTo?._id || "",
    });
  }

  onDelete(taskId: string): void {
    this.taskService.deleteTask(taskId).subscribe({
      next: () => this.fetchTasks(),
      error: (err) => this.onHttpError(err, "Task delete failed"),
    });
  }

  dismissError(): void {
    this.errorMessage = "";
  }

  clearForm(): void {
    this.editingTaskId = "";
    this.taskForm.reset({
      title: "",
      description: "",
      status: "pending",
      assignedTo: "",
    });
  }

  logout(): void {
    this.authService.logout();
  }

  goToManagerDashboard(): void {
    this.router.navigate(["/manager-dashboard"]);
  }

  private fetchAssignableUsers(): void {
    this.userService.getAssignableUsers().subscribe({
      next: (users) => {
        this.assignableUsers = users;
      },
      error: (err) => {
        this.errorMessage = getHttpErrorMessage(err, "Could not load assignable users");
      },
    });
  }

  private afterSave(): void {
    this.isSubmitting = false;
    this.clearForm();
    this.fetchTasks();
  }

  private onHttpError(error: unknown, fallback: string): void {
    this.isSubmitting = false;
    this.errorMessage = getHttpErrorMessage(error, fallback);
  }
}
