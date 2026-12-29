import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().trim().email("Valid email address is required."),
  password: z.string().min(1, "Password is required."),
});

export type TSignInForm = z.infer<typeof signInSchema>;
