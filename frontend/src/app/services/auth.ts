import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { Observable, tap } from "rxjs";
import { AuthResponse, User } from "../models/models";

@Injectable({
  providedIn: "root",
})
export class Auth {
  private readonly apiUrl = "http://localhost:5000/api/auth";

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  register(payload: {
    username: string;
    email: string;
    password: string;
    role: string;
    managerId?: string;
    teamLeadId?: string;
  }): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/register`, payload)
      .pipe(tap((response) => this.storeAuth(response)));
  }

  getRegistrationOptions(): Observable<{ managers: User[]; teamLeads: User[] }> {
    return this.http.get<{ managers: User[]; teamLeads: User[] }>(`${this.apiUrl}/register-options`);
  }

  login(payload: { email: string; password: string }): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, payload)
      .pipe(tap((response) => this.storeAuth(response)));
  }

  getToken(): string | null {
    return localStorage.getItem("token");
  }

  getCurrentUser(): User | null {
    const user = localStorage.getItem("user");
    return user ? (JSON.parse(user) as User) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    this.router.navigate(["/login"]);
  }

  private storeAuth(response: AuthResponse): void {
    localStorage.setItem("token", response.token);
    localStorage.setItem("user", JSON.stringify(response.user));
  }
}
