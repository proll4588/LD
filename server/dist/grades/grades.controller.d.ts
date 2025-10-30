import { GradesService } from './grades.service';
import { CreateGradeDto } from './dto/create-grade.dto';
import { UpdateGradeDto } from './dto/update-grade.dto';
import { CreateHomeworkGradeDto } from './dto/create-homework-grade.dto';
export declare class GradesController {
    private readonly gradesService;
    constructor(gradesService: GradesService);
    create(createGradeDto: CreateGradeDto): import("@prisma/client").Prisma.Prisma__GradeClient<{
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    createOrUpdateHomeworkGrade(createHomeworkGradeDto: CreateHomeworkGradeDto, req: any): Promise<{
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        student: {
            created_at: Date;
            id: number;
            role: import("@prisma/client").$Enums.Role;
            login: string;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string;
            phone_number: string | null;
            updated_at: Date;
        };
        subject: {
            id: number;
            name: string;
        };
        teacher: {
            created_at: Date;
            id: number;
            role: import("@prisma/client").$Enums.Role;
            login: string;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string;
            phone_number: string | null;
            updated_at: Date;
        };
    } & {
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
    })[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__GradeClient<({
        student: {
            created_at: Date;
            id: number;
            role: import("@prisma/client").$Enums.Role;
            login: string;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string;
            phone_number: string | null;
            updated_at: Date;
        };
        subject: {
            id: number;
            name: string;
        };
        teacher: {
            created_at: Date;
            id: number;
            role: import("@prisma/client").$Enums.Role;
            login: string;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string;
            phone_number: string | null;
            updated_at: Date;
        };
    } & {
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, updateGradeDto: UpdateGradeDto): import("@prisma/client").Prisma.Prisma__GradeClient<{
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__GradeClient<{
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
