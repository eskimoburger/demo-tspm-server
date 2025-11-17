"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const Student_1 = require("../entities/Student");
const router = (0, express_1.Router)();
// Get user by student ID
router.get('/byuser/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const studentRepo = database_1.AppDataSource.getRepository(Student_1.Student);
        const results = await studentRepo.find({
            where: { student_id: id }
        });
        if (results.length === 0) {
            res.status(404).json({ message: 'Student not found' });
            return;
        }
        const student = results[0];
        res.send({
            id: student.student_id,
            thname: student.name_th,
            thlastname: student.lastname_th,
            enname: null, // Not available in Student entity
            enlastname: null, // Not available in Student entity
        });
    }
    catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get user by student ID with full URL (v2)
router.get('/byuserv2/:id', async (req, res) => {
    try {
        const fullUrl = req.protocol + '://' + req.get('host');
        const { id } = req.params;
        const studentRepo = database_1.AppDataSource.getRepository(Student_1.Student);
        const results = await studentRepo.find({
            where: { student_id: id }
        });
        res.send({
            results: results,
            message: `${fullUrl}/cat.jpg`
        });
    }
    catch (error) {
        console.error('Get user v2 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Update user by student ID
router.put('/update/byuser/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name_en, lastname_en, name, lastname, nickname, email, phone } = req.body;
        const studentRepo = database_1.AppDataSource.getRepository(Student_1.Student);
        const student = await studentRepo.findOne({
            where: { student_id: id }
        });
        if (!student) {
            res.status(404).json({ message: 'Student not found' });
            return;
        }
        // Update student fields
        student.name_th = name;
        student.lastname_th = lastname;
        // Note: Student entity doesn't have name_eng, lastname_eng, nickname, email, phone fields
        // If these are needed, the entity should be updated first
        await studentRepo.save(student);
        res.send({ message: 'Update successful' });
    }
    catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=UserDetail.js.map