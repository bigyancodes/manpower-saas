
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './create-user.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async create(id: string, createUserDto: CreateUserDto) {
        // ID comes from Supabase Auth (passed by caller) or generated if needed?
        // Usually Supabase handles ID. 
        // If we are "pre-creating" a user (e.g. Admin invites Recruiter), we might not have a Supabase ID yet.
        // However, the Schema has `id` as string (not default uuid). It expects Supabase ID.
        // Plan: We create the user in Supabase via Admin API (AuthService) then save here.
        // For this service, we assume the ID is provided or we use a temporary one?
        // Wait, Schema said `id String @id`. It implies manual assignment (Supabase ID).

        return this.prisma.user.create({
            data: {
                id: id,
                email: createUserDto.email,
                name: createUserDto.name,
                role: createUserDto.role || UserRole.RECRUITER,
                isActive: true,
                agencyId: createUserDto.agencyId || null,
                branchId: createUserDto.branchId || null,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
        });
    }

    async findByEmail(email: string) {
        return this.prisma.user.findUnique({
            where: { email },
            include: { agency: true }, // Include agency info for Guards
        });
    }

    async findOne(id: string) {
        return this.prisma.user.findUnique({
            where: { id },
            include: { agency: true },
        });
    }
}
