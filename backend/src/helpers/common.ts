import mongoose, { type Types } from "mongoose";

export function ObjectId(id: string | Types.ObjectId): Types.ObjectId {
  if (id instanceof mongoose.Types.ObjectId) {
    return id;
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ObjectId: ${id}`);
  }

  return new mongoose.Types.ObjectId(id);
}

export function stripQueryString(url?: string): string | undefined {
  if (!url) {
    return undefined;
  }

  const queryIndex = url.indexOf("?");
  return queryIndex === -1 ? url : url.slice(0, queryIndex);
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
