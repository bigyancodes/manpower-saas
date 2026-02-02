import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/create-user.dto';

@Injectable()
export class AuthService {
    private supabase: SupabaseClient;

    constructor(private readonly usersService: UsersService) {
        // Initialize Supabase Client
        // Note: For backend admin tasks (like creating users without logging in), 
        // we ideally need the SERVICE_ROLE_KEY. 
        // But for signing in, we just need URL and ANON_KEY/SERVICE_KEY.
        const supabaseUrl = process.env.SUPABASE_URL;
        const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseKey) {
            console.error('Supabase credentials missing inside AuthService');
        }

        this.supabase = createClient(supabaseUrl!, supabaseKey!, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        });
    }

    async signUp(email: string, password: string, name?: string) {
        // 1. Sign up user in Supabase Auth
        const { data, error } = await this.supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            throw new BadRequestException(error.message);
        }

        if (!data.user) {
            throw new InternalServerErrorException('User creation failed');
        }

        // 2. Create user in local database
        // We use the ID from Supabase to ensure consistency
        const createUserDto: CreateUserDto = {
            email: data.user.email!,
            name: name || '',
            // Default role is RECRUITER or whatever UsersService defaults to (likely GUEST or RECRUITER based on code)
            // UsersService handles role defaults if missing.
        };

        console.log('DEBUG: Creating local user:', {
            supabaseUserId: data.user.id,
            email: data.user.email,
            name: name || '',
            dto: createUserDto
        });

        try {
            await this.usersService.create(data.user.id, createUserDto);
        } catch (dbError: any) {
            // If DB creation fails, we might want to cleanup Supabase user?
            // For now, just log and throw. 
            // In a real app, we might want transactions or eventual consistency.
            console.error('Failed to create user in DB after Supabase signup', dbError);
            throw new InternalServerErrorException(`Failed to create local user profile: ${dbError.message}`);
        }

        return { message: 'User registered successfully', user: data.user };
    }

    async signIn(email: string, password: string) {
        const { data, error } = await this.supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            throw new BadRequestException(error.message);
        }

        return {
            access_token: data.session?.access_token,
            refresh_token: data.session?.refresh_token,
            user: data.user,
        };
    }
}
