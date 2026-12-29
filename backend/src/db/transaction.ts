import mongoose, { type ClientSession } from "mongoose";

/**
 * Runs `fn` inside one MongoDB transaction and returns what it returns.
 * Everything written with the session commits together or not at all.
 *
 * The driver may run `fn` again after a transient error, so `fn` must be safe
 * to repeat.
 */
export async function runInTransaction<T>(
  fn: (session: ClientSession) => Promise<T>,
): Promise<T> {
  const session = await mongoose.startSession();

  try {
    let result!: T;

    await session.withTransaction(async () => {
      result = await fn(session);
    });

    return result;
  } finally {
    await session.endSession();
  }
}
