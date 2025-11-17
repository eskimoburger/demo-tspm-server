"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const Teacher_1 = require("../entities/Teacher");
const router = (0, express_1.Router)();
// Get all teachers
router.get('/', async (req, res) => {
    try {
        const teacherRepo = database_1.AppDataSource.getRepository(Teacher_1.Teacher);
        const results = await teacherRepo.find();
        res.send(results);
    }
    catch (error) {
        console.error('Get all teachers error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get teacher by username
router.get('/byuser/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const teacherRepo = database_1.AppDataSource.getRepository(Teacher_1.Teacher);
        const results = await teacherRepo.find({
            where: { username: id }
        });
        console.log('pull Complete');
        res.send(results);
    }
    catch (error) {
        console.error('Get teacher by username error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Add new teacher
router.post('/teachers', async (req, res) => {
    try {
        const { teacher_name } = req.body;
        if (!teacher_name) {
            res.status(400).json({ message: 'Teacher name is required' });
            return;
        }
        const teacherRepo = database_1.AppDataSource.getRepository(Teacher_1.Teacher);
        // Get the last teacher to generate new username
        const teachers = await teacherRepo.find({
            order: { id: 'DESC' },
            take: 1
        });
        if (teachers.length === 0) {
            res.status(500).json({ message: 'No teachers in database to generate username' });
            return;
        }
        const lastTeacher = teachers[0];
        const lastUsername = lastTeacher.username || 't0';
        // Extract number from username (e.g., "t123" -> 123)
        const match = lastUsername.match(/\d+/);
        const lastIndex = match ? parseInt(match[0]) : 0;
        const newIndex = lastIndex + 1;
        const newUsernameFinal = `t${newIndex}`;
        // Create new teacher
        const newTeacher = teacherRepo.create({
            name: teacher_name,
            username: newUsernameFinal
        });
        await teacherRepo.save(newTeacher);
        res.send('Add Complete!!');
    }
    catch (error) {
        console.error('Add teacher error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=Allteacher.js.map