import { Role } from '@prisma/client';
export declare class CreateUserDto {
    login?: string;
    password?: string;
    first_name: string;
    last_name: string;
    middle_name?: string;
    email?: string;
    phone_number?: string;
    role: Role;
}
