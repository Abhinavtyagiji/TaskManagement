import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable } from "rxjs";
import { ManagerLeadGroup, User } from "../models/models";
import { Auth } from "./auth";

@Injectable({
  providedIn: "root",
})
export class UserService {
  private readonly apiUrl = "http://localhost:5000/api/users";

  constructor(
    private http: HttpClient,
    private authService: Auth
  ) {}

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  getAssignableUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/assignable`, { headers: this.getHeaders() });
  }

  getManagerDashboard(): Observable<ManagerLeadGroup[]> {
    return this.http.get<ManagerLeadGroup[]>(`${this.apiUrl}/manager-dashboard`, {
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
