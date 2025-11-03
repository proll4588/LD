"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivationController = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("./users.service");
const activate_user_dto_1 = require("./dto/activate-user.dto");
let ActivationController = class ActivationController {
    usersService;
    constructor(usersService) {
        this.usersService = usersService;
    }
    async validateToken(token) {
        const user = await this.usersService.validateActivationToken(token);
        return {
            valid: true,
            first_name: user.first_name,
            last_name: user.last_name,
            middle_name: user.middle_name,
            email: user.email,
            role: user.role,
        };
    }
    async activate(activateUserDto) {
        const user = await this.usersService.activateUser(activateUserDto.activation_token, activateUserDto.login, activateUserDto.password);
        const { password_hash, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
};
exports.ActivationController = ActivationController;
__decorate([
    (0, common_1.Get)('validate/:token'),
    __param(0, (0, common_1.Param)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ActivationController.prototype, "validateToken", null);
__decorate([
    (0, common_1.Post)('activate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [activate_user_dto_1.ActivateUserDto]),
    __metadata("design:returntype", Promise)
], ActivationController.prototype, "activate", null);
exports.ActivationController = ActivationController = __decorate([
    (0, common_1.Controller)('activation'),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], ActivationController);
//# sourceMappingURL=activation.controller.js.map