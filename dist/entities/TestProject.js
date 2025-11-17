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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestProject = void 0;
const typeorm_1 = require("typeorm");
const TestStudent_1 = require("./TestStudent");
let TestProject = class TestProject {
};
exports.TestProject = TestProject;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], TestProject.prototype, "id_project", void 0);
__decorate([
    (0, typeorm_1.PrimaryColumn)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], TestProject.prototype, "members", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], TestProject.prototype, "project_name_th", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], TestProject.prototype, "project_name_eng", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true, default: 0 }),
    __metadata("design:type", Number)
], TestProject.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true, default: 0 }),
    __metadata("design:type", Number)
], TestProject.prototype, "state", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => TestStudent_1.TestStudent, (testStudent) => testStudent.test_project),
    (0, typeorm_1.JoinColumn)({ name: 'members' }),
    __metadata("design:type", TestStudent_1.TestStudent)
], TestProject.prototype, "test_students", void 0);
exports.TestProject = TestProject = __decorate([
    (0, typeorm_1.Entity)('test_project'),
    (0, typeorm_1.Index)(['members'])
], TestProject);
//# sourceMappingURL=TestProject.js.map