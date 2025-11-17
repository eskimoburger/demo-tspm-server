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
exports.TestStudent = void 0;
const typeorm_1 = require("typeorm");
const TestProject_1 = require("./TestProject");
const AssesStudent_1 = require("./AssesStudent");
let TestStudent = class TestStudent {
};
exports.TestStudent = TestStudent;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], TestStudent.prototype, "student_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], TestStudent.prototype, "prefix_th", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], TestStudent.prototype, "student_name_th", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], TestStudent.prototype, "student_lastname_th", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], TestStudent.prototype, "student_name_eng", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], TestStudent.prototype, "student_lastname_eng", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], TestStudent.prototype, "student_email", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], TestStudent.prototype, "phone", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], TestStudent.prototype, "nickname", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], TestStudent.prototype, "pic", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => TestProject_1.TestProject, (testProject) => testProject.test_students),
    __metadata("design:type", Array)
], TestStudent.prototype, "test_project", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => AssesStudent_1.AssesStudent, (assesStudent) => assesStudent.test_students),
    __metadata("design:type", Array)
], TestStudent.prototype, "asses_student", void 0);
exports.TestStudent = TestStudent = __decorate([
    (0, typeorm_1.Entity)('test_students')
], TestStudent);
//# sourceMappingURL=TestStudent.js.map