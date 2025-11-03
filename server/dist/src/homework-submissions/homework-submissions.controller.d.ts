import { HomeworkSubmissionsService } from './homework-submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
export declare class HomeworkSubmissionsController {
    private readonly submissionsService;
    constructor(submissionsService: HomeworkSubmissionsService);
    createOrUpdate(createSubmissionDto: CreateSubmissionDto, user: any): Promise<{
        id: number;
        attachment_url: string | null;
        student_id: number;
        homework_id: number;
        content: string | null;
        submission_date: Date;
    }>;
    getSubmissionsForHomework(homeworkId: number): Promise<({
        student: {
            id: number;
            login: string | null;
            first_name: string;
            last_name: string;
            middle_name: string | null;
        };
    } & {
        id: number;
        attachment_url: string | null;
        student_id: number;
        homework_id: number;
        content: string | null;
        submission_date: Date;
    })[]>;
}
