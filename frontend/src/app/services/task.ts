import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { TaskItem } from "../models/models";
import { Auth } from "./auth";

@Injectable({
  providedIn: "root",
})
export class Task {
  private readonly apiUrl = "http://localhost:5000/api/tasks";

  constructor(
    private http: HttpClient,
    private authService: Auth
  ) {}

  getTasks(status = ""): Observable<TaskItem[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set("status", status);
    }
    return this.http.get<TaskItem[]>(this.apiUrl, {
      headers: this.getHeaders(),
      params,
    });
  }

  createTask(payload: {
    title: string;
    description: string;
    status: string;
    assignedTo?: string;
  }): Observable<TaskItem> {
    return this.http.post<TaskItem>(this.apiUrl, payload, {
      headers: this.getHeaders(),
    });
  }

  updateTask(
    id: string,
    payload: { title: string; description: string; status: string; assignedTo?: string }
  ): Observable<TaskItem> {
    return this.http.put<TaskItem>(`${this.apiUrl}/${id}`, payload, {
      headers: this.getHeaders(),
    });
  }

  deleteTask(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }
}
