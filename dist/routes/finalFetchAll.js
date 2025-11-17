"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const TestStudent_1 = require("../entities/TestStudent");
const Teacher_1 = require("../entities/Teacher");
const router = (0, express_1.Router)();
// Fetch list of students and teachers for insert data
router.get('/', async (req, res) => {
    try {
        const testStudentRepo = database_1.AppDataSource.getRepository(TestStudent_1.TestStudent);
        const teacherRepo = database_1.AppDataSource.getRepository(Teacher_1.Teacher);
        // Get all students with formatted names
        const students = await testStudentRepo
            .createQueryBuilder('test_students')
            .select([
            "CONCAT(test_students.prefix_th, ' ', test_students.student_name_th, ' ', test_students.student_lastname_th) as name",
            'test_students.student_id as id'
        ])
            .getRawMany();
        // Get all teachers
        const teachers = await teacherRepo.find();
        res.json({
            studentList: students,
            teacherList: teachers
        });
    }
    catch (error) {
        console.error('Fetch all error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=finalFetchAll.js.map