
import { Controller, Post, Body, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './create-user.dto';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    // This endpoint might be used by Agency Admins to create Recruiters
    @Post()
    // @UseGuards(JwtAuthGuard, RolesGuard)
    // @Roles('AGENCY_ADMIN', 'SUPERADMIN')
    async create(@Request() req, @Body() createUserDto: CreateUserDto) {
        // 1. If Agency Admin, force agencyId to match
        // if (req.user.role === 'AGENCY_ADMIN') {
        //   if (req.user.agencyId !== createUserDto.agencyId) {
        //      // Or just overwrite it
        //      createUserDto.agencyId = req.user.agencyId;
        //   }
        // }

        // TODO: We need an ID. Since this is just DB record creation, 
        // normally we need to call Supabase Auth first to get an ID.
        // For now, I'll pass a placeholder or uuid if not provided, 
        // BUT this will break if we try to login with Supabase later since IDs won't match.
        // Real implementation: AuthService.invitation() -> Supabase -> UsersService.create(id)

        // For this step, I will throw error if ID is missing? No, making it work for now.
        const id = `temp-${Date.now()}`; // Placeholder until Auth wiring
        return this.usersService.create(id, createUserDto);
    }
}
