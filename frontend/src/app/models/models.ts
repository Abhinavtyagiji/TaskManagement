export type UserRole = "Manager" | "Team Lead" | "Employee";

export interface User {
  _id: string;
  username: string;
  email: string;
  role: UserRole;
  managerId?: string | null;
  teamLeadId?: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

export interface TaskItem {
  _id: string;
  title: string;
  description: string;
  status: "pending" | "completed";
  createdBy: Pick<User, "_id" | "username" | "role">;
  assignedTo: Pick<User, "_id" | "username" | "role">;
  createdAt: string;
  updatedAt: string;
}

export interface ManagerLeadGroup {
  teamLead: User;
  tasks: TaskItem[];
}
