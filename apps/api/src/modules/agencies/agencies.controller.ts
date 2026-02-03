import { Controller, Get, Post, Body } from '@nestjs/common';
import { AgenciesService } from './agencies.service';
import { CreateAgencyDto } from './create-agency.dto';
// Valid guards will be added later when AuthModule is fully wired
// import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
// import { RolesGuard } from '../../common/guards/roles.guard';
// import { Roles } from '../../common/decorators/roles.decorator';

@Controller('agencies')
export class AgenciesController {
  constructor(private readonly agenciesService: AgenciesService) {}

  @Post()
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles('SUPERADMIN')
  async create(@Body() createAgencyDto: CreateAgencyDto) {
    // Guards will be added once fully implemented
    return this.agenciesService.create(createAgencyDto);
  }

  @Get()
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles('SUPERADMIN')
  async findAll() {
    return this.agenciesService.findAll();
  }

  // Endpoint for Agency to view itself
  @Get('me')
  // @UseGuards(JwtAuthGuard)
  findMe() {
    // Will use req.user.agencyId once JWT strategy is wired
    return { message: 'Agency Profile will go here' };
  }
}
