import { HttpErrorResponse } from "@angular/common/http";

export function getHttpErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error;
    if (body && typeof body === "object" && "message" in body) {
      const msg = (body as { message?: unknown }).message;
      if (typeof msg === "string" && msg.trim()) {
        return msg;
      }
    }
    if (typeof body === "string" && body.trim()) {
      return body.length > 240 ? fallback : body;
    }
    if (error.status === 0) {
      return "Cannot reach the server. Start the backend (npm run dev in the backend folder) and try again.";
    }
    if (error.status === 401) {
      return "Not authorized or session expired. Please log in again.";
    }
    if (error.status === 403) {
      return "You do not have permission to do this.";
    }
    if (error.status === 404) {
      return "Resource not found.";
    }
    if (error.status >= 500) {
      return "Server error. Please try again later.";
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
