import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import type { IUserDocument } from "@/db/models/user";
import { ADMIN_ROLE } from "@/enums/common.enum";
import { AppError } from "@/helpers/app-error";
import { ObjectId, stripQueryString } from "@/helpers/common";
import { Middleware } from "@/middleware/auth";

const middlewareInstance = new Middleware();

function createMockRequest(overrides: Partial<Request> = {}): Request {
  return {
    headers: {},
    path: "/api/auth/me",
    ...overrides,
  } as Request;
}

const mockRes = {} as Response;

describe("Middleware", () => {
  it("authMiddleware throws 401 AppError when req.user is missing", () => {
    const req = createMockRequest();
    let nextCalled = false;
    const next: NextFunction = () => {
      nextCalled = true;
    };

    assert.throws(
      () => middlewareInstance.authMiddleware(req, mockRes, next),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === httpStatus.UNAUTHORIZED &&
        err.messageCode === ERROR_CODES.SESSION_EXPIRED,
    );
    assert.equal(nextCalled, false);
  });

  it("authMiddleware calls next() when req.user is populated", () => {
    const req = createMockRequest({
      user: { _id: ObjectId("507f1f77bcf86cd799439011") } as IUserDocument,
    });
    let nextCalled = false;
    const next: NextFunction = () => {
      nextCalled = true;
    };

    middlewareInstance.authMiddleware(req, mockRes, next);
    assert.equal(nextCalled, true);
  });

  it("adminMiddleware throws 403 AppError when user is not admin", () => {
    const req = createMockRequest({
      user: {
        _id: ObjectId("507f1f77bcf86cd799439011"),
        isAdmin: false,
      } as IUserDocument,
    });

    assert.throws(
      () => middlewareInstance.adminMiddleware(req, mockRes, () => {}),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === httpStatus.FORBIDDEN &&
        err.messageCode === ERROR_CODES.FORBIDDEN,
    );
  });

  it("adminMiddleware calls next() when user is admin", () => {
    const req = createMockRequest({
      user: {
        _id: ObjectId("507f1f77bcf86cd799439011"),
        isAdmin: true,
      } as IUserDocument,
    });
    let nextCalled = false;

    middlewareInstance.adminMiddleware(req, mockRes, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
  });

  it("jwtDecoder skips when no token is provided", async () => {
    const req = createMockRequest();
    let nextCalled = false;
    const next: NextFunction = () => {
      nextCalled = true;
    };

    await middlewareInstance.jwtDecoder(req, mockRes, next);
    assert.equal(nextCalled, true);
    assert.equal(req.user, undefined);
  });

  it("jwtDecoder throws 401 AppError on invalid Bearer token", async () => {
    const req = createMockRequest({
      headers: { authorization: "Bearer invalid.jwt.token" },
    });

    await assert.rejects(
      () => middlewareInstance.jwtDecoder(req, mockRes, () => {}),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === httpStatus.UNAUTHORIZED &&
        err.messageCode === ERROR_CODES.SESSION_EXPIRED,
    );
  });

  it("requireRole allows super_admin regardless of role list", () => {
    const guard = middlewareInstance.requireRole(ADMIN_ROLE.CONTENT_ADMIN);
    const req = createMockRequest({
      user: {
        isAdmin: true,
        adminRole: ADMIN_ROLE.SUPER_ADMIN,
      } as IUserDocument,
    });
    let nextCalled = false;

    guard(req, mockRes, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
  });

  it("requireRole throws 403 AppError when adminRole is not allowed", () => {
    const guard = middlewareInstance.requireRole(ADMIN_ROLE.VERIFICATION_ADMIN);
    const req = createMockRequest({
      user: {
        isAdmin: true,
        adminRole: ADMIN_ROLE.READ_ONLY_ADMIN,
      } as IUserDocument,
    });

    assert.throws(
      () => guard(req, mockRes, () => {}),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === httpStatus.FORBIDDEN &&
        err.messageCode === ERROR_CODES.FORBIDDEN,
    );
  });
});

describe("common helpers", () => {
  it("stripQueryString removes query parameters", () => {
    assert.equal(stripQueryString("/api/auth/me?foo=bar"), "/api/auth/me");
    assert.equal(stripQueryString("/api/auth/me"), "/api/auth/me");
    assert.equal(stripQueryString(undefined), undefined);
  });
});
