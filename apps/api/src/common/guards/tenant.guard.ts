
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class TenantGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const params = request.params;
        const body = request.body;

        // Super Admins can access anything (or maybe not? Depends on strictness)
        // User asked for "one agencies should not be able to view other agencies anything"
        // So SuperAdmin can view all, but AgencyUser cannot.
        if (user?.role === 'SUPERADMIN') return true;

        if (!user || !user.agencyId) {
            // If standard user has no agencyId, they shouldn't access tenant data
            return false;
        }

        // Check Route Params (e.g. GET /agencies/:id)
        if (params.id && request.url.includes('/agencies')) {
            if (params.id !== user.agencyId) {
                throw new ForbiddenException('You cannot access another agency data');
            }
        }

        // Check Body (e.g. POST /candidates with agencyId)
        // We strictly enforce that they can only write to their own agencyId
        if (body.agencyId && body.agencyId !== user.agencyId) {
            throw new ForbiddenException('You cannot create resources for another agency');
        }

        return true;
    }
}
