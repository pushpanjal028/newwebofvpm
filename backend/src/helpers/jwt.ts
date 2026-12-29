import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { envConfig } from "@/config/env";

export interface DecodedJwtPayload extends JwtPayload {
  id?: string;
  _id?: string;
  isAdmin?: boolean;
  type?: string;
}

export const jwtHelper = {
  signToken(
    payload: object,
    expiresIn: SignOptions["expiresIn"] = "7d",
  ): string {
    return jwt.sign(payload, envConfig.JWT_SECRET, { expiresIn });
  },

  verifyToken<T extends DecodedJwtPayload = DecodedJwtPayload>(
    token: string,
  ): T {
    return jwt.verify(token, envConfig.JWT_SECRET) as T;
  },
};
