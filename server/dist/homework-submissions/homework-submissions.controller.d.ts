import { HomeworkSubmissionsService } from './homework-submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
export declare class HomeworkSubmissionsController {
    private readonly submissionsService;
    constructor(submissionsService: HomeworkSubmissionsService);
    createOrUpdate(createSubmissionDto: CreateSubmissionDto, user: any): Promise<{
        id: number;
        attachment_url: string | null;
        student_id: number;
        content: string | null;
        homework_id: number;
        submission_date: Date;
    }>;
}
