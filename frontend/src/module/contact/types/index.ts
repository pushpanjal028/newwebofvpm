import type { ApiResponse } from "@/types/api-response";

export interface IContactRequest {
  from_name: string;
  from_email: string;
  message: string;
}

export type TContactResponse = ApiResponse<null>;
