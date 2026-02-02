
import { IsEmail, IsNotEmpty, IsOptional, IsString, IsEnum } from 'class-validator';
import { UserRole } from '@prisma/client';

export class CreateUserDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEnum(UserRole)
    @IsOptional()
    role?: UserRole;

    @IsString()
    @IsOptional()
    agencyId?: string;

    @IsString()
    @IsOptional()
    branchId?: string;

    // Note: Password is NOT here because Supabase Auth handles it.
    // We only sync the user profile after they sign up or when we pre-create them.
}
