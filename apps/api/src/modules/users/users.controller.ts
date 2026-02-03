import { Controller, Post, Body } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './create-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // This endpoint might be used by Agency Admins to create Recruiters
  @Post()
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles('AGENCY_ADMIN', 'SUPERADMIN')
  async create(@Body() createUserDto: CreateUserDto) {
    // Agency Admin validation will be added once guards are wired
    // Placeholder ID until Auth wiring - will be replaced with Supabase user ID
    const id = `temp-${Date.now()}`;
    return this.usersService.create(id, createUserDto);
  }
}
