import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class SupabaseStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        process.env.SUPABASE_JWT_SECRET ||
        process.env.SUPABASE_ANON_KEY ||
        'fallback-secret',
      // IMPORTANT: Configure SUPABASE_JWT_SECRET in your .env for proper JWT verification.
      // The Anon Key is NOT the JWT secret - get the JWT secret from Supabase Dashboard > Settings > API.
    });
  }

  async validate(payload: { sub: string; email?: string }) {
    // Payload comes from Supabase JWT (sub = user_id)
    const user = await this.usersService.findOne(payload.sub);
    // If user exists in our DB, return full user profile
    if (user) {
      return user;
    }
    // If user doesn't exist (e.g., first-time login after Supabase auth),
    // return a minimal profile so protected routes can identify them
    return { id: payload.sub, email: payload.email, role: 'GUEST' };
  }
}
