import { PrismaService } from '../prisma/prisma.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
export declare class HomeworkSubmissionsService {
    private prisma;
    constructor(prisma: PrismaService);
    createOrUpdate(dto: CreateSubmissionDto, studentId: number): Promise<{
        id: number;
        attachment_url: string | null;
        student_id: number;
        content: string | null;
        homework_id: number;
        submission_date: Date;
    }>;
}
