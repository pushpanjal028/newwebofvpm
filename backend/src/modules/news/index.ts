import { Router } from "express";

/**
 * News Router
 */
export class NewsRouter {
  public readonly router: Router;

  constructor() {
    this.router = Router();

    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // Placeholder module; no backend news endpoints are currently mounted.
  }
}

export default new NewsRouter().router;
