import { Injectable, NestMiddleware } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import type { NextFunction, Request, Response } from 'express';

export interface RequestContext {
  requestId: string;
}

export const requestContext = new AsyncLocalStorage<RequestContext>();

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction): void {
    const header = req.headers['x-request-id'];
    const requestId = Array.isArray(header)
      ? header[0]
      : (header ??
        `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);

    requestContext.run({ requestId }, () => next());
  }
}
