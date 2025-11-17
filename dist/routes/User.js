"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const StudentReg_1 = require("../entities/StudentReg");
const TestStudentReg_1 = require("../entities/TestStudentReg");
const TeacherReg_1 = require("../entities/TeacherReg");
const StudentProject_1 = require("../entities/StudentProject");
const router = (0, express_1.Router)();
// Login route for students_reg table
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            res.json({ loggedIn: false, message: 'Username and password are required' });
            return;
        }
        const studentRegRepo = database_1.AppDataSource.getRepository(StudentReg_1.StudentReg);
        const result = await studentRegRepo.findOne({
            where: { username }
        });
        if (!result) {
            res.json({ loggedIn: false, message: "User doesn't exist" });
            return;
        }
        // Direct password comparison (not secure, but matching original implementation)
        if (password === result.password) {
            res.json({
                loggedIn: true,
                username: username,
                role: result.role,
            });
        }
        else {
            res.json({ loggedIn: false, message: 'wrong password or username' });
        }
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ loggedIn: false, message: 'Server error' });
    }
});
// Login route for test_students_reg and teachers_reg (UNION query)
router.post('/all', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            res.json({ loggedIn: false, message: 'Username and password are required' });
            return;
        }
        const testStudentRegRepo = database_1.AppDataSource.getRepository(TestStudentReg_1.TestStudentReg);
        const teacherRegRepo = database_1.AppDataSource.getRepository(TeacherReg_1.TeacherReg);
        // Try to find user in test_students_reg first
        let result = await testStudentRegRepo.findOne({
            where: { username }
        });
        // If not found, try teachers_reg
        if (!result) {
            result = await teacherRegRepo.findOne({
                where: { username }
            });
        }
        if (!result) {
            res.json({ loggedIn: false, message: 'ไม่พบข้อมูลผู้ใช้' });
            return;
        }
        console.log(`${result.username} Login Complete`);
        // Direct password comparison (not secure, but matching original implementation)
        if (password === result.password) {
            res.json({
                loggedIn: true,
                username: username,
                role: result.role,
                id: result.id,
            });
        }
        else {
            res.json({
                loggedIn: false,
                message: 'ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง',
            });
        }
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ loggedIn: false, message: 'Server error' });
    }
});
// Test route (sends username back)
router.post('/test', async (req, res) => {
    try {
        const { username } = req.body;
        console.log(username);
        res.send('good');
    }
    catch (error) {
        console.error('Test error:', error);
        res.status(500).send('Server error');
    }
});
// Get project by student name
router.get('/getproject/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const studentProjectRepo = database_1.AppDataSource.getRepository(StudentProject_1.StudentProject);
        const results = await studentProjectRepo.find({
            where: { student_name: id }
        });
        if (results.length === 0) {
            res.send([
                {
                    project_name_eng: 'nodata',
                },
            ]);
            return;
        }
        res.send(results);
    }
    catch (error) {
        console.error('Get project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=User.js.map