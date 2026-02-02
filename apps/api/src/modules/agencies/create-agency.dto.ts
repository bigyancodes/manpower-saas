
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateAgencyDto {
    @IsString()
    @IsNotEmpty()
    name: String;

    @IsString()
    @IsNotEmpty()
    code: String;

    @IsEmail()
    @IsNotEmpty()
    email: String;

    @IsString()
    @IsOptional()
    phone?: String;

    @IsString()
    @IsOptional()
    address?: String;
}
