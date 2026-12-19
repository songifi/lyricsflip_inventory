import {
  ForbiddenException,
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

/**
 * Enforces company-scoped access by ensuring requests targeting a company
 * resource match the authenticated user's companyId.
 * Applies to routes like /companies/:id and any route that carries companyId.
 */
@Injectable()
export class CompanyDataIsolationMiddleware implements NestMiddleware {
  use(req: Request & { user?: any; companyId?: string }, _res: Response, next: NextFunction) {
    const userCompanyId = req.user?.companyId;
    const paramCompanyId = (req.params as any)?.id || (req.params as any)?.companyId;
    const bodyCompanyId = (req.body as any)?.companyId;
    const queryCompanyId = (req.query as any)?.companyId as string | undefined;

    const requestedCompanyId = paramCompanyId || bodyCompanyId || queryCompanyId;

    // If the request is company-scoped and user is authenticated with a company,
    // block cross-company access.
    if (userCompanyId && requestedCompanyId && userCompanyId !== requestedCompanyId) {
      throw new ForbiddenException('Access to another company is not allowed');
    }

    // For authenticated users, prefer their companyId as the effective scope.
    if (userCompanyId && !requestedCompanyId) {
      req.companyId = userCompanyId;
      if (req.body && typeof req.body === 'object' && !req.body.companyId) {
        req.body.companyId = userCompanyId;
      }
    }

    next();
  }
}
