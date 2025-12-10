import { UsersService } from './users.service';
import { ActivateUserDto } from './dto/activate-user.dto';
export declare class ActivationController {
    private readonly usersService;
    constructor(usersService: UsersService);
    validateToken(token: string): Promise<{
        valid: boolean;
        first_name: string;
        last_name: string;
        middle_name: string | null;
        email: string | null;
        role: import("@prisma/client").$Enums.Role;
    }>;
    activate(activateUserDto: ActivateUserDto): Promise<{
        id: number;
        login: string | null;
        activation_token: string | null;
        role: import("@prisma/client").$Enums.Role;
        first_name: string;
        last_name: string;
        middle_name: string | null;
        email: string | null;
        phone_number: string | null;
        is_activated: boolean;
        activation_token_expires_at: Date | null;
        created_at: Date;
        updated_at: Date;
    }>;
}
