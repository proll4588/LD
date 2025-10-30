import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';
import { PrismaService } from '../prisma/prisma.service';
export declare class AcademicYearsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createAcademicYearDto: CreateAcademicYearDto): import("@prisma/client").Prisma.Prisma__AcademicYearClient<{
        id: number;
        year_name: string;
        start_date: Date;
        end_date: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<{
        id: number;
        year_name: string;
        start_date: Date;
        end_date: Date;
    }[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__AcademicYearClient<{
        id: number;
        year_name: string;
        start_date: Date;
        end_date: Date;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateAcademicYearDto: UpdateAcademicYearDto): import("@prisma/client").Prisma.Prisma__AcademicYearClient<{
        id: number;
        year_name: string;
        start_date: Date;
        end_date: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__AcademicYearClient<{
        id: number;
        year_name: string;
        start_date: Date;
        end_date: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
