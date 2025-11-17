"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const Student_1 = require("../entities/Student");
const TestStudent_1 = require("../entities/TestStudent");
const StudentRegForTest_1 = require("../entities/StudentRegForTest");
const bcrypt = __importStar(require("bcrypt"));
const router = (0, express_1.Router)();
// Get all students from students table
router.get('/', async (req, res) => {
    try {
        const studentRepo = database_1.AppDataSource.getRepository(Student_1.Student);
        const results = await studentRepo.find();
        if (results.length > 0) {
            console.log('Pull Students Complete!!');
        }
        res.send(results);
    }
    catch (error) {
        console.error('Get all students error:', error);
        res.status(500).send(error);
    }
});
// Get all test students with formatted list
router.get('/test', async (req, res) => {
    try {
        const testStudentRepo = database_1.AppDataSource.getRepository(TestStudent_1.TestStudent);
        const results = await testStudentRepo.find();
        const listStudent = results.map((student) => ({
            id: student.student_id,
            name: `${student.prefix_th || ''} ${student.student_name_th || ''} ${student.student_lastname_th || ''}`.trim(),
        }));
        res.send({ count: results.length, studentList: listStudent });
    }
    catch (error) {
        console.error('Get test students error:', error);
        res.status(500).send(error);
    }
});
// Get single test student by ID
router.get('/test/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const testStudentRepo = database_1.AppDataSource.getRepository(TestStudent_1.TestStudent);
        const results = await testStudentRepo.find({
            where: { student_id: id }
        });
        if (results.length === 0) {
            res.status(404).send({ message: 'Student not found' });
            return;
        }
        const listStudent = results.map((student) => ({
            id: student.student_id,
            prefix_th: student.prefix_th,
            thname: student.student_name_th,
            thlastname: student.student_lastname_th,
            enname: student.student_name_eng,
            enlastname: student.student_lastname_eng,
            nickname: student.nickname || 'ยังไม่มีข้อมูล',
            email: student.student_email,
            tel: student.phone || 'ยังไม่มีข้อมูล',
            teacher: 'ยังไม่มีข้อมูล',
        }));
        res.send({ count: results.length, studentList: listStudent });
    }
    catch (error) {
        console.error('Get test student by ID error:', error);
        res.status(500).send(error);
    }
});
// Get test student with picture
router.get('/get/:id', async (req, res) => {
    try {
        const { id } = req.params;
        console.log(id);
        const testStudentRepo = database_1.AppDataSource.getRepository(TestStudent_1.TestStudent);
        const results = await testStudentRepo.find({
            where: { student_id: id }
        });
        if (results.length === 0) {
            res.status(404).json({ message: 'Student not found' });
            return;
        }
        const student = results[0];
        const fullUrl = `${req.protocol}://${req.get('host')}/imagesProfiles/${student.pic}`;
        const noImage = `${req.protocol}://${req.get('host')}/imagesProfiles/noimage.jpg`;
        let picture = '';
        let status = false;
        if (student.pic === 'ยังไม่มีรายละเอียด' || !student.pic) {
            picture = noImage;
            status = false;
        }
        else {
            picture = fullUrl;
            status = true;
        }
        res.send({
            dataStudent: student,
            picture: { status, data: picture },
        });
    }
    catch (error) {
        console.error('Get student with picture error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Check and update password with bcrypt
router.post('/check/:idStudent', async (req, res) => {
    try {
        const { idStudent } = req.params;
        const { oldPassword, newPassword } = req.body;
        if (!oldPassword || !newPassword) {
            res.status(400).json({ status: false, message: 'Old password and new password are required' });
            return;
        }
        const studentRegRepo = database_1.AppDataSource.getRepository(StudentRegForTest_1.StudentRegForTest);
        const results = await studentRegRepo.find({
            where: { username: idStudent }
        });
        if (results.length === 0) {
            res.status(404).json({ status: false, message: 'User not found' });
            return;
        }
        const user = results[0];
        const hash = await bcrypt.compare(oldPassword, user.password);
        if (hash) {
            const salt = await bcrypt.genSalt();
            const hashPassword = await bcrypt.hash(newPassword, salt);
            user.password = hashPassword;
            await studentRegRepo.save(user);
            res.send({ status: true });
        }
        else {
            res.send({ status: false });
        }
    }
    catch (error) {
        console.error('Check password error:', error);
        res.status(500).json({ status: false, message: 'Server error' });
    }
});
// Edit student profile
router.put('/edit', async (req, res) => {
    try {
        const { editStudent } = req.body;
        if (!editStudent || !editStudent.student_id) {
            res.status(400).send('Invalid request data');
            return;
        }
        const testStudentRepo = database_1.AppDataSource.getRepository(TestStudent_1.TestStudent);
        const student = await testStudentRepo.findOne({
            where: { student_id: editStudent.student_id }
        });
        if (!student) {
            res.status(404).send('Student not found');
            return;
        }
        // Update student fields
        student.student_name_th = editStudent.student_name_th;
        student.student_lastname_th = editStudent.student_lastname_th;
        student.student_name_eng = editStudent.student_name_eng;
        student.student_lastname_eng = editStudent.student_lastname_eng;
        student.student_email = editStudent.student_email;
        student.phone = editStudent.phone;
        student.nickname = editStudent.nickname;
        await testStudentRepo.save(student);
        res.send('Edit Successfully');
    }
    catch (error) {
        console.error('Edit student error:', error);
        res.status(500).send(error);
    }
});
exports.default = router;
//# sourceMappingURL=AllStudent.js.map