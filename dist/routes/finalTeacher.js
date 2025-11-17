"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const CommitteeProject_1 = require("../entities/CommitteeProject");
const MidExamResult_1 = require("../entities/MidExamResult");
const FinalExamResult_1 = require("../entities/FinalExamResult");
const Asses_1 = require("../entities/Asses");
const AssesStudent_1 = require("../entities/AssesStudent");
const TestAssess_1 = require("../entities/TestAssess");
const TestDataProject_1 = require("../entities/TestDataProject");
const Notification_1 = require("../entities/Notification");
const LogNotification_1 = require("../entities/LogNotification");
const router = (0, express_1.Router)();
// Confirm or reject state 1 (proposal)
router.put('/confirm-state1/:teacherId/:status', async (req, res) => {
    try {
        const { status, teacherId } = req.params;
        const { description, idNotification } = req.body;
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const logRepo = database_1.AppDataSource.getRepository(LogNotification_1.LogNotification);
        console.log(status, teacherId, description, idNotification);
        const statusValue = parseInt(status);
        // Update committee status
        await committeeRepo
            .createQueryBuilder()
            .update(CommitteeProject_1.CommitteeProject)
            .set({ status: statusValue })
            .where('id_teacher = :teacherId', { teacherId })
            .execute();
        // Delete notification
        await notificationRepo.delete({ id_noti: idNotification });
        // Add log notification
        const log = logRepo.create({
            id_teacher: parseInt(teacherId),
            description
        });
        await logRepo.save(log);
        if (statusValue === 1) {
            res.send({ status: true, message: 'Submitted Complete' });
        }
        else if (statusValue === 2) {
            res.send({ status: true, message: 'Rejected Complete' });
        }
    }
    catch (error) {
        console.error('Confirm state1 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get file for state 3
router.get('/file-state3/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const fullUrl = `${req.protocol}://${req.get('host')}/${idProject}/state3file.pdf`;
        res.send(fullUrl);
    }
    catch (error) {
        console.error('Get file state3 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Validation for state 3
router.put('/validation-state3/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { idTeacher, idNotification, description } = req.body;
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const logRepo = database_1.AppDataSource.getRepository(LogNotification_1.LogNotification);
        // Update committee status_state3
        await committeeRepo.update({ project_id: parseInt(idProject), id_teacher: idTeacher }, { status_state3: 1 });
        // Delete notification
        await notificationRepo.delete({ id_noti: idNotification });
        // Add log notification
        const log = logRepo.create({
            id_teacher: idTeacher,
            description
        });
        await logRepo.save(log);
        console.log(idNotification, description);
        res.send({ status: true, message: 'ValidationState3 Complete' });
    }
    catch (error) {
        console.error('Validation state3 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get mid exam results
router.get('/mid-exam-result/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        const project = await projectRepo.findOne({
            where: { id: parseInt(idProject) }
        });
        const results = await database_1.AppDataSource
            .createQueryBuilder()
            .select([
            'mid_exam_results.exam_status',
            'mid_exam_results.id_teacher',
            'mid_exam_results.exam_value',
            'mid_exam_results.exam_details',
            'committee_project.committee_name',
            'committee_project.role',
            'committee_project.project_name_eng',
            'committee_project.project_id'
        ])
            .from('mid_exam_results', 'mid_exam_results')
            .innerJoin('committee_project', 'committee_project', 'mid_exam_results.id_teacher = committee_project.id_teacher')
            .where('committee_project.project_id = :idProject', { idProject })
            .andWhere('mid_exam_results.id_project = :idProject', { idProject })
            .getRawMany();
        res.send({
            status: true,
            exam_result: results,
            project: project
        });
    }
    catch (error) {
        console.error('Get mid exam result error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Validation for state 5
router.put('/validation-state5/:idProject/:status', async (req, res) => {
    try {
        const { idProject, status } = req.params;
        const { idTeacher, idNotification, description, edit } = req.body;
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const midExamRepo = database_1.AppDataSource.getRepository(MidExamResult_1.MidExamResult);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const logRepo = database_1.AppDataSource.getRepository(LogNotification_1.LogNotification);
        console.log(idProject, status, idTeacher, idNotification, description, edit);
        // Update committee status_state5
        await committeeRepo.update({ project_id: parseInt(idProject), id_teacher: idTeacher }, { status_state5: 1 });
        if (parseInt(status) === 2 && edit) {
            // Append edit to exam details
            const midExam = await midExamRepo.findOne({
                where: { id_teacher: idTeacher, id_project: parseInt(idProject) }
            });
            if (midExam) {
                midExam.exam_details = (midExam.exam_details || '') + edit;
                await midExamRepo.save(midExam);
            }
        }
        // Delete notification
        await notificationRepo.delete({ id_noti: idNotification });
        // Add log notification
        const log = logRepo.create({
            id_teacher: idTeacher,
            description
        });
        await logRepo.save(log);
        if (parseInt(status) === 1) {
            res.send({ status: true, message: 'ValidationState5 Complete' });
        }
        else if (parseInt(status) === 2) {
            res.send({ status: true, message: 'Edit And ValidationState5 Complete' });
        }
    }
    catch (error) {
        console.error('Validation state5 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get assessment form for project
router.get('/asses/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        console.log(idProject);
        const projectData = await database_1.AppDataSource
            .createQueryBuilder()
            .select([
            'id',
            'project_id',
            'project_name_th',
            'project_name_eng',
            '0 AS asses1',
            '0 AS asses2',
            '0 AS asses3',
            '0 AS asses4',
            '0 AS asses5'
        ])
            .from('test_data_project', 'test_data_project')
            .where('id = :idProject', { idProject })
            .getRawOne();
        const members = await database_1.AppDataSource
            .createQueryBuilder()
            .select([
            'test_project.members as id',
            "CONCAT(test_students.prefix_th, ' ', test_students.student_name_th, ' ', test_students.student_lastname_th) as name",
            "'' as student1",
            "'' as student2",
            "'' as student3",
            "'' as student4"
        ])
            .from('test_project', 'test_project')
            .innerJoin('test_students', 'test_students', 'test_project.members = test_students.student_id')
            .where('test_project.id_project = :idProject', { idProject })
            .getRawMany();
        res.send({
            status: true,
            message: 'Fetch Asses Complete',
            project_asses: projectData,
            student_asses: members
        });
    }
    catch (error) {
        console.error('Get asses error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Submit assessment
router.post('/asses/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { asses, assesStudent, assesStatus, feedback, idNotification, idTeacher, description } = req.body;
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        const assesRepo = database_1.AppDataSource.getRepository(Asses_1.Asses);
        const assesStudentRepo = database_1.AppDataSource.getRepository(AssesStudent_1.AssesStudent);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const logRepo = database_1.AppDataSource.getRepository(LogNotification_1.LogNotification);
        // Update project asses_status
        await projectRepo.update({ id: parseInt(idProject) }, { asses_status: assesStatus });
        // Add assessment
        const assessment = assesRepo.create({
            id_project: parseInt(idProject),
            asses1: asses.asses1,
            asses2: asses.asses2,
            asses3: asses.asses3,
            asses4: asses.asses4,
            asses5: asses.asses5,
            feedback
        });
        await assesRepo.save(assessment);
        // Add student assessments
        for (const student of assesStudent) {
            const studentAssess = assesStudentRepo.create({
                id_student: student.id,
                id_project: parseInt(idProject),
                student1: student.student1,
                student2: student.student2,
                student3: student.student3,
                student4: student.student4
            });
            await assesStudentRepo.save(studentAssess);
        }
        // Delete notification
        await notificationRepo.delete({ id_noti: idNotification });
        // Add log notification
        const log = logRepo.create({
            id_teacher: idTeacher,
            description
        });
        await logRepo.save(log);
        res.send({ status: true, message: 'Asses Complete' });
    }
    catch (error) {
        console.error('Submit asses error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get file for state 9
router.get('/file-state9/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const fullUrl = `${req.protocol}://${req.get('host')}/${idProject}/state9file.pdf`;
        res.send(fullUrl);
    }
    catch (error) {
        console.error('Get file state9 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Confirm state 9 (test request)
router.put('/confirm-state9/:teacherId/:status', async (req, res) => {
    try {
        const { status, teacherId } = req.params;
        const { description, idNotification, testFeedback, idProject } = req.body;
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        const testAssessRepo = database_1.AppDataSource.getRepository(TestAssess_1.TestAssess);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const logRepo = database_1.AppDataSource.getRepository(LogNotification_1.LogNotification);
        console.log(status, teacherId, description, idNotification, testFeedback, idProject);
        const statusValue = parseInt(status);
        // Update test status
        await projectRepo.update({ id: parseInt(idProject) }, { test_status: statusValue });
        // Add test feedback if provided
        if (testFeedback && testFeedback.length > 0) {
            const feedback = testAssessRepo.create({
                id_project: parseInt(idProject),
                test_feedback: testFeedback
            });
            await testAssessRepo.save(feedback);
        }
        // Delete notification
        await notificationRepo.delete({ id_noti: idNotification });
        // Add log notification
        const log = logRepo.create({
            id_teacher: parseInt(teacherId),
            description
        });
        await logRepo.save(log);
        if (testFeedback && testFeedback.length > 0) {
            res.send({
                status: true,
                message: 'Update test status and Add test feedback Complete'
            });
        }
        else {
            res.send({
                status: true,
                message: 'Update test status and No test feedback Complete'
            });
        }
    }
    catch (error) {
        console.error('Confirm state9 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get final exam results
router.get('/final-exam-result/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        const project = await projectRepo.findOne({
            where: { id: parseInt(idProject) }
        });
        const results = await database_1.AppDataSource
            .createQueryBuilder()
            .select([
            'final_exam_results.exam_status',
            'final_exam_results.id_teacher',
            'final_exam_results.exam_value',
            'final_exam_results.exam_details',
            'committee_project.committee_name',
            'committee_project.role',
            'committee_project.project_name_eng',
            'committee_project.project_id'
        ])
            .from('final_exam_results', 'final_exam_results')
            .innerJoin('committee_project', 'committee_project', 'final_exam_results.id_teacher = committee_project.id_teacher')
            .where('committee_project.project_id = :idProject', { idProject })
            .andWhere('final_exam_results.id_project = :idProject', { idProject })
            .getRawMany();
        res.send({
            status: true,
            exam_result: results,
            project: project
        });
    }
    catch (error) {
        console.error('Get final exam result error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Validation for state 10
router.put('/validation-state10/:teacherId/:idProject', async (req, res) => {
    try {
        const { idProject, teacherId } = req.params;
        const { idNotification, description } = req.body;
        const stateName = 'ยืนยันบันทึกผลการสอบโครงงาน';
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        // Update committee status_state10
        await committeeRepo.update({ id_teacher: parseInt(teacherId), project_id: parseInt(idProject) }, { status_state10: 1 });
        // Delete notification
        await notificationRepo.delete({ id_noti: idNotification });
        // Check if all committees validated
        const committees = await committeeRepo.find({
            where: { project_id: parseInt(idProject) }
        });
        const statuses = committees.map((c) => c.status_state10);
        const allValidated = statuses.every((status) => status === 1);
        if (allValidated) {
            // Get advisor
            const advisor = await committeeRepo.findOne({
                where: {
                    project_id: parseInt(idProject),
                    role: 'อาจารย์ที่ปรึกษา'
                }
            });
            if (advisor) {
                // Get project data
                const project = await projectRepo.findOne({
                    where: { id: parseInt(idProject) }
                });
                const messageD = `${project?.project_name_eng} ได้รับการตรวจสอบจากอาจารย์ประจำโครงงานทั้งหมดเรียบร้อยแล้ว`;
                // Add notification to advisor
                const notification = notificationRepo.create({
                    description: messageD,
                    state_name: stateName,
                    id_teacher: advisor.id_teacher,
                    id_project: parseInt(idProject)
                });
                await notificationRepo.save(notification);
                res.send('Send Complete!!');
            }
            else {
                res.send({ status: false, message: 'Advisor not found' });
            }
        }
        else {
            res.send({
                status: false,
                TestArray: statuses,
                message: 'Hello false'
            });
        }
    }
    catch (error) {
        console.error('Validation state10 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Validation state 10 with edit (test version)
router.put('/validation-state10-test/:teacherId/:idProject', async (req, res) => {
    try {
        const { idProject, teacherId } = req.params;
        const { idNotification, edit } = req.body;
        const stateName = 'ยืนยันบันทึกผลการสอบโครงงาน';
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const finalExamRepo = database_1.AppDataSource.getRepository(FinalExamResult_1.FinalExamResult);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        // Update committee status
        await committeeRepo.update({ id_teacher: parseInt(teacherId), project_id: parseInt(idProject) }, { status_state10: 1 });
        // Update exam details if edit provided
        if (edit) {
            const finalExam = await finalExamRepo.findOne({
                where: { id_teacher: parseInt(teacherId), id_project: parseInt(idProject) }
            });
            if (finalExam) {
                finalExam.exam_details = (finalExam.exam_details || '') + edit;
                await finalExamRepo.save(finalExam);
            }
        }
        // Delete notification
        await notificationRepo.delete({ id_noti: idNotification });
        // Check if all validated
        const committees = await committeeRepo.find({
            where: { project_id: parseInt(idProject) }
        });
        const statuses = committees.map((c) => c.status_state10);
        const allValidated = statuses.every((status) => status === 1);
        if (allValidated) {
            const advisor = await committeeRepo.findOne({
                where: {
                    project_id: parseInt(idProject),
                    role: 'อาจารย์ที่ปรึกษา'
                }
            });
            if (advisor) {
                const project = await projectRepo.findOne({
                    where: { id: parseInt(idProject) }
                });
                const messageD = `${project?.project_name_eng} ได้รับการตรวจสอบจากอาจารย์ประจำโครงงานทั้งหมดเรียบร้อยแล้ว`;
                const notification = notificationRepo.create({
                    description: messageD,
                    state_name: stateName,
                    id_teacher: advisor.id_teacher,
                    id_project: parseInt(idProject)
                });
                await notificationRepo.save(notification);
                res.send('Send Complete!!');
            }
            else {
                res.send({ status: false, message: 'Advisor not found' });
            }
        }
        else {
            res.send({
                status: false,
                TestArray: statuses,
                message: 'Hello false'
            });
        }
    }
    catch (error) {
        console.error('Validation state10 test error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Test route
router.get('/test', (req, res) => {
    console.log(global.__basedir);
    res.send('Test route');
});
// Get project details
router.get('/get-project/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const project = await database_1.AppDataSource
            .getRepository(TestDataProject_1.TestDataProject)
            .findOne({ where: { id: parseInt(id) } });
        const committees = await database_1.AppDataSource
            .getRepository(CommitteeProject_1.CommitteeProject)
            .createQueryBuilder('committee_project')
            .select('*, committee_name AS teacher_name')
            .where('project_id = :id', { id })
            .getRawMany();
        const members = await database_1.AppDataSource
            .createQueryBuilder()
            .select([
            'test_project.members as id',
            "CONCAT(test_students.prefix_th, ' ', test_students.student_name_th, ' ', test_students.student_lastname_th) as name"
        ])
            .from('test_project', 'test_project')
            .innerJoin('test_students', 'test_students', 'test_project.members = test_students.student_id')
            .where('test_project.id_project = :id', { id })
            .getRawMany();
        res.send({
            data: {
                project_details: project,
                committees: committees,
                members: members
            }
        });
    }
    catch (error) {
        console.error('Get project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Validation state 11
router.put('/validation-state11/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { idNotification } = req.body;
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        await notificationRepo.delete({ id_noti: idNotification });
        await projectRepo.update({ id: parseInt(idProject) }, { final_status: 1 });
        res.send({ status: true, message: 'Validation complete' });
    }
    catch (error) {
        console.error('Validation state11 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Count projects by teacher
router.get('/count-project/:idTeacher', async (req, res) => {
    try {
        const { idTeacher } = req.params;
        const allP = await database_1.AppDataSource
            .createQueryBuilder()
            .select('COUNT(test_data_project.id) as allP')
            .from('committee_project', 'committee_project')
            .innerJoin('test_data_project', 'test_data_project', 'committee_project.project_id = test_data_project.id')
            .where('committee_project.id_teacher = :idTeacher', { idTeacher })
            .getRawOne();
        const allR = await database_1.AppDataSource
            .createQueryBuilder()
            .select('COUNT(test_data_project.id) as allR')
            .from('committee_project', 'committee_project')
            .innerJoin('test_data_project', 'test_data_project', 'committee_project.project_id = test_data_project.id')
            .where('committee_project.id_teacher = :idTeacher', { idTeacher })
            .andWhere('test_data_project.state < 14')
            .getRawOne();
        const allS = await database_1.AppDataSource
            .createQueryBuilder()
            .select('COUNT(test_data_project.id) as allS')
            .from('committee_project', 'committee_project')
            .innerJoin('test_data_project', 'test_data_project', 'committee_project.project_id = test_data_project.id')
            .where('committee_project.id_teacher = :idTeacher', { idTeacher })
            .andWhere('test_data_project.state = 14')
            .getRawOne();
        res.send({
            allP: allP?.allP,
            allR: allR?.allR,
            allS: allS?.allS
        });
    }
    catch (error) {
        console.error('Count project error:', error);
        res.status(500).send(error);
    }
});
exports.default = router;
//# sourceMappingURL=finalTeacher.js.map