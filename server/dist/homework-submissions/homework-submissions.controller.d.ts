import { HomeworkSubmissionsService } from './homework-submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
export declare class HomeworkSubmissionsController {
    private readonly submissionsService;
    constructor(submissionsService: HomeworkSubmissionsService);
    createOrUpdate(createSubmissionDto: CreateSubmissionDto, user: any): Promise<{
        id: number;
        homework_id: number;
        student_id: number;
        submission_date: Date;
        content: string | null;
        attachment_url: string | null;
    }>;
    getSubmissionsForHomework(homeworkId: number): Promise<({
        student: {
            id: number;
            login: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
        };
    } & {
        id: number;
        homework_id: number;
        student_id: number;
        submission_date: Date;
        content: string | null;
        attachment_url: string | null;
    })[]>;
}
