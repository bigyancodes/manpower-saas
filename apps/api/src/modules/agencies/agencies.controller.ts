
import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { AgenciesService } from './agencies.service';
import { CreateAgencyDto } from './create-agency.dto';
// Valid guards will be added later when AuthModule is fully wired
// import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
// import { RolesGuard } from '../../common/guards/roles.guard';
// import { Roles } from '../../common/decorators/roles.decorator';

@Controller('agencies')
export class AgenciesController {
    constructor(private readonly agenciesService: AgenciesService) { }

    @Post()
    // @UseGuards(JwtAuthGuard, RolesGuard)
    // @Roles('SUPERADMIN') 
    async create(@Body() createAgencyDto: CreateAgencyDto) {
        // TODO: Uncomment guards above once fully implemented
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
    async findMe(@Request() req) {
        // This will rely on req.user.agencyId populated by JWT strategy
        // return this.agenciesService.findOne(req.user.agencyId);
        return { message: "Agency Profile will go here" };
    }
}
