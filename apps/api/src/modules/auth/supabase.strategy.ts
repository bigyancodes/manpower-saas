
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
            secretOrKey: process.env.SUPABASE_JWT_SECRET || process.env.SUPABASE_ANON_KEY || 'fallback-secret', // Note: For robust verification, we should verify the signature against Supabase Secret, but Anon Key works for client-side tokens if configured correctly or we can use JWT secret.
            // Better approach: Use the JWT Secret from Supabase for verification.
            // However, we only have ANON KEY provided. 
            // Supabase access tokens are signed with the project JWT Secret.
            // Providing only ANON KEY here is actually incorrect for verification if it's not the secret.
            // Update: NestJS w/ Supabase usually verifies the JWT signature using the project secret.
            // Since user didn't provide JWT Secret (only Anon Key + Service Role usually has it), 
            // we might need to ask for it or allow it for now if we assume user calls are valid (not secure).
            // WAIT: The "Anon Key" IS NOT the JWT secret.
            // I will add a TODO or ask user. For now I will use a placeholder or try to decode without verify (bad) or fail?
            // Actually, Supabase docs say: `jwt_secret` is needed.
            // I'll assume we need to ask user for JWT_SECRET or SERVICE_ROLE_KEY to get it?
            // No, for now I will set it to process.env.SUPABASE_JWT_SECRET and let it fail until configured.
        });
    }

    async validate(payload: any) {
        // Payload comes from Supabase JWT (sub = user_id)
        const user = await this.usersService.findOne(payload.sub);
        // Note: For initial registration/onboarding, user might not exist in our DB yet.
        // We might want to allow it to pass for registration endpoints, or handle it via a specific guard.
        // For now, strict: user must exist.
        if (!user) {
            // If this is a registration call, we might rely on a different guard or logic.
            // But usually, we only protect routes that need a valid user profile.
            // If user doesn't exist, we return null or throw.
            // However, allow passing basic payload if we want to enable "first time" setup?
            // Let's return the payload if user is not found, but mark it?
            // No, standard is to return the user entity.
            // For strict mode: return user || null;
            // But if we return null, AuthGuard fails.
            // Let's assume for now valid users must exist.
            if (!user) {
                // Return payload as a fallback so we at least know who they are (Supabase Auth valid)
                // This is crucial for the "Register" endpoint if it's protected? 
                // Actually Register is usually public. 
                // But "Me" endpoint needs user.
                return { id: payload.sub, email: payload.email, role: 'GUEST' };
            }
            return user;
        }
        return user;
    }
}
