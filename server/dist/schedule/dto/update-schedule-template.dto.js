"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateScheduleTemplateDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_schedule_template_dto_1 = require("./create-schedule-template.dto");
class UpdateScheduleTemplateDto extends (0, mapped_types_1.PartialType)(create_schedule_template_dto_1.CreateScheduleTemplateDto) {
}
exports.UpdateScheduleTemplateDto = UpdateScheduleTemplateDto;
//# sourceMappingURL=update-schedule-template.dto.js.map