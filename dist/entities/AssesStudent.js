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
exports.AssesStudent = void 0;
const typeorm_1 = require("typeorm");
const TestStudent_1 = require("./TestStudent");
let AssesStudent = class AssesStudent {
};
exports.AssesStudent = AssesStudent;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], AssesStudent.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], AssesStudent.prototype, "id_student", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], AssesStudent.prototype, "id_project", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', nullable: true }),
    __metadata("design:type", Number)
], AssesStudent.prototype, "student1", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', nullable: true }),
    __metadata("design:type", Number)
], AssesStudent.prototype, "student2", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', nullable: true }),
    __metadata("design:type", Number)
], AssesStudent.prototype, "student3", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', nullable: true }),
    __metadata("design:type", Number)
], AssesStudent.prototype, "student4", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], AssesStudent.prototype, "student_name", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => TestStudent_1.TestStudent, (testStudent) => testStudent.asses_student),
    (0, typeorm_1.JoinColumn)({ name: 'id_student' }),
    __metadata("design:type", TestStudent_1.TestStudent)
], AssesStudent.prototype, "test_students", void 0);
exports.AssesStudent = AssesStudent = __decorate([
    (0, typeorm_1.Entity)('asses_student'),
    (0, typeorm_1.Index)(['id_student']),
    (0, typeorm_1.Index)(['id_project'])
], AssesStudent);
//# sourceMappingURL=AssesStudent.js.map