import { AcademicYearsService } from './academic-years.service';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';
export declare class AcademicYearsController {
    private readonly academicYearsService;
    constructor(academicYearsService: AcademicYearsService);
    create(createAcademicYearDto: CreateAcademicYearDto): import("@prisma/client").Prisma.Prisma__AcademicYearClient<{
        id: number;
        start_date: Date;
        year_name: string;
        end_date: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<{
        id: number;
        start_date: Date;
        year_name: string;
        end_date: Date;
    }[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__AcademicYearClient<{
        id: number;
        start_date: Date;
        year_name: string;
        end_date: Date;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, updateAcademicYearDto: UpdateAcademicYearDto): import("@prisma/client").Prisma.Prisma__AcademicYearClient<{
        id: number;
        start_date: Date;
        year_name: string;
        end_date: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__AcademicYearClient<{
        id: number;
        start_date: Date;
        year_name: string;
        end_date: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
