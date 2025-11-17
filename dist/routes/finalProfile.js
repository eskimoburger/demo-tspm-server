"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const TestStudent_1 = require("../entities/TestStudent");
const router = (0, express_1.Router)();
// Get student profile by student ID
router.get('/student-profile/:studentId', async (req, res) => {
    try {
        const { studentId } = req.params;
        const testStudentRepo = database_1.AppDataSource.getRepository(TestStudent_1.TestStudent);
        const results = await testStudentRepo.find({
            where: { student_id: studentId }
        });
        if (results.length === 0) {
            res.status(404).json({ message: 'Student not found' });
            return;
        }
        const student = results[0];
        let status = false;
        const fullUrl = `${req.protocol}://${req.get('host')}/imagesProfiles/${student.pic}`;
        const noImage = `${req.protocol}://${req.get('host')}/imagesProfiles/noimage.jpg`;
        let picture = '';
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
            picture: { status, data: picture }
        });
    }
    catch (error) {
        console.error('Get student profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=finalProfile.js.map