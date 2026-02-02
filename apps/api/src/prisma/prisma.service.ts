import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor() {
        const connectionString = process.env.DATABASE_URL;
        // Fix: Remove sslmode=require to prevent pg from enforcing strict verification
        // and allow us to use rejectUnauthorized: false
        const cleanConnectionString = connectionString ? connectionString.replace('?sslmode=require', '').replace('&sslmode=require', '') : connectionString;

        const pool = new Pool({
            connectionString: cleanConnectionString,
            ssl: { rejectUnauthorized: false }
        });
        const adapter = new PrismaPg(pool);
        super({ adapter });
    }

    async onModuleInit() {
        await this.$connect();
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }
}
