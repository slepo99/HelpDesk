import { ApiError } from "@/shared/api/client";

export function getErrorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : "No connection with server";
}