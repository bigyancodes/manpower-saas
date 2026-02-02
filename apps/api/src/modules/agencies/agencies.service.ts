
import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAgencyDto } from './create-agency.dto';

@Injectable()
export class AgenciesService {
    constructor(private prisma: PrismaService) { }

    async create(createAgencyDto: CreateAgencyDto) {
        // Check if code exists
        const existing = await this.prisma.agency.findUnique({
            where: { code: createAgencyDto.code as string },
        });
        if (existing) {
            throw new ConflictException('Agency code already exists');
        }

        return this.prisma.agency.create({
            data: {
                name: createAgencyDto.name as string,
                code: createAgencyDto.code as string,
                email: createAgencyDto.email as string,
                phone: createAgencyDto.phone as string,
                address: createAgencyDto.address as string,
            },
        });
    }

    async findAll() {
        return this.prisma.agency.findMany();
    }

    async findOne(id: string) {
        return this.prisma.agency.findUnique({
            where: { id },
        });
    }
}
