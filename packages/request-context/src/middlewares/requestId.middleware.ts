// src/common/middleware/request-id.middleware.ts
import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { randomUUID } from "node:crypto";
import { ClsService } from "../cls/cls.service";

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  constructor(private readonly clsService: ClsService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const requestId = (req.headers["x-request-id"] as string) || randomUUID();

    // 1. set header and sent request to services
    req.headers["x-request-id"] = requestId;

    // 2. set header and sent response to client
    res.setHeader("X-Request-ID", requestId);

    const initialStore = {
      requestId,
    };

    // 3. save requestId into AsyncLocalStorage
    this.clsService.run(initialStore, () => {
      next();
    });
  }
}
