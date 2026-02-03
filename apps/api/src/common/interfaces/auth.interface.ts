/**
 * Authenticated user attached to request by JWT strategy
 */
export interface AuthenticatedUser {
  id: string;
  email?: string;
  role: string;
  agencyId?: string;
}

/**
 * Extended Express Request with authenticated user
 */
export interface AuthenticatedRequest {
  user?: AuthenticatedUser;
  params: Record<string, string>;
  body: Record<string, unknown>;
  url: string;
}
