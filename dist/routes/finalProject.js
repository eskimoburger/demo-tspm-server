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
const TestProject_1 = require("../entities/TestProject");
const TestDataProject_1 = require("../entities/TestDataProject");
const CommitteeProject_1 = require("../entities/CommitteeProject");
const Notification_1 = require("../entities/Notification");
const MidExamResult_1 = require("../entities/MidExamResult");
const FinalExamResult_1 = require("../entities/FinalExamResult");
const Asses_1 = require("../entities/Asses");
const TestAssess_1 = require("../entities/TestAssess");
const FinalAssess_1 = require("../entities/FinalAssess");
const TestProjectFile_1 = require("../entities/TestProjectFile");
const Logbook_1 = require("../entities/Logbook");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const router = (0, express_1.Router)();
// Helper function to remove directory recursively
const removeDir = (dirPath) => {
    if (fs.existsSync(dirPath)) {
        const files = fs.readdirSync(dirPath);
        if (files.length > 0) {
            files.forEach((filename) => {
                const filePath = path.join(dirPath, filename);
                if (fs.statSync(filePath).isDirectory()) {
                    removeDir(filePath);
                }
                else {
                    fs.unlinkSync(filePath);
                }
            });
            fs.rmdirSync(dirPath);
            return 'Delete Complete!!';
        }
        else {
            fs.rmdirSync(dirPath);
            return 'Delete Complete!!';
        }
    }
    else {
        console.log('Directory path not found.');
        return 'Directory path not found.';
    }
};
// Get project details for student
router.get('/project-detail/:idStudent', async (req, res) => {
    try {
        const { idStudent } = req.params;
        const testProjectRepo = database_1.AppDataSource.getRepository(TestProject_1.TestProject);
        const checkResult = await testProjectRepo.find({
            where: { members: idStudent }
        });
        if (checkResult.length === 0) {
            res.send({ status: false, message: 'No Data Student in database' });
            return;
        }
        const idProject = checkResult[0].id_project;
        const projectData = await database_1.AppDataSource
            .getRepository(TestDataProject_1.TestDataProject)
            .findOne({ where: { id: idProject } });
        const committees = await database_1.AppDataSource
            .getRepository(CommitteeProject_1.CommitteeProject)
            .createQueryBuilder('committee_project')
            .select('*, committee_name AS teacher_name')
            .where('project_id = :idProject', { idProject })
            .getRawMany();
        const advisor = await database_1.AppDataSource
            .getRepository(CommitteeProject_1.CommitteeProject)
            .createQueryBuilder('committee_project')
            .select('*, committee_name AS teacher_name')
            .where("project_id = :idProject AND role = 'อาจารย์ที่ปรึกษา'", { idProject })
            .getRawOne();
        const members = await database_1.AppDataSource
            .createQueryBuilder()
            .select([
            'test_project.members as id',
            "CONCAT(test_students.prefix_th, ' ', test_students.student_name_th, ' ', test_students.student_lastname_th) as name"
        ])
            .from('test_project', 'test_project')
            .innerJoin('test_students', 'test_students', 'test_project.members = test_students.student_id')
            .where('test_project.id_project = :idProject', { idProject })
            .getRawMany();
        res.send({
            status: true,
            message: 'Fetch Data Student Complete',
            data: {
                projectData: projectData,
                committees: committees,
                advisor: advisor,
                members: members
            }
        });
    }
    catch (error) {
        console.error('Get project detail error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get project by student (test/push version)
router.get('/testPush/:id_student', async (req, res) => {
    try {
        const { id_student } = req.params;
        const testProjectRepo = database_1.AppDataSource.getRepository(TestProject_1.TestProject);
        const results = await testProjectRepo.find({
            where: { members: id_student, status: 0 }
        });
        if (results.length === 0) {
            res.send({ status: false, message: 'No data' });
            return;
        }
        const projectNameEng = results[0].project_name_eng;
        // Get project members
        const members = await database_1.AppDataSource
            .createQueryBuilder()
            .select([
            'test_students.student_id as id',
            "CONCAT(test_students.prefix_th, ' ', test_students.student_name_th, ' ', test_students.student_lastname_th) as name"
        ])
            .from('test_project', 'test_project')
            .innerJoin('test_students', 'test_students', 'test_project.members = test_students.student_id')
            .where('test_project.project_name_eng = :projectNameEng', { projectNameEng })
            .getRawMany();
        // Get committees
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const committees = await committeeRepo.find({
            where: { project_name_eng: projectNameEng || undefined }
        });
        const teacher = committees.map((c) => ({
            teacher_name: c.committee_name,
            role: c.role,
            id_teacher: c.id_teacher
        }));
        // Get project data
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        const projectData = await projectRepo.findOne({
            where: { project_name_eng: projectNameEng || undefined }
        });
        res.status(200).send({
            status: true,
            message: 'pull data successful',
            project_th: results[0].project_name_th,
            project_eng: results[0].project_name_eng,
            state: projectData?.state,
            logbook: projectData?.logbook,
            id_project: projectData?.id,
            members: members,
            committees: teacher,
            description: projectData?.project_description,
            idP: projectData?.id,
            assesStatus: projectData?.asses_status,
            testStatus: projectData?.test_status,
            finalStatus: projectData?.final_status,
            finalAsses: projectData?.final_assess
        });
    }
    catch (error) {
        console.error('Test push error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Submit state 1 (proposal)
router.post('/state-1-demo', async (req, res) => {
    try {
        const { project_th, project_eng, project_des, selectedStudent, selectedTeacher } = req.body;
        const stateName = 'เสนอหัวข้อโครงงาน';
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const testProjectRepo = database_1.AppDataSource.getRepository(TestProject_1.TestProject);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const fileRepo = database_1.AppDataSource.getRepository(TestProjectFile_1.TestProjectFile);
        // Create project
        const project = projectRepo.create({
            project_name_th: project_th,
            project_name_eng: project_eng,
            project_description: project_des
        });
        const savedProject = await projectRepo.save(project);
        const insertId = savedProject.id;
        // Add committees
        for (const teacher of selectedTeacher) {
            const teacherObj = JSON.parse(teacher.teacher);
            const committee = committeeRepo.create({
                committee_name: teacherObj.name,
                role: teacher.role,
                id_teacher: teacherObj.id,
                project_id: insertId
            });
            await committeeRepo.save(committee);
        }
        // Add members
        for (const student of selectedStudent) {
            const member = testProjectRepo.create({
                project_name_th: project_th,
                project_name_eng: project_eng,
                id_project: insertId,
                members: student.id
            });
            await testProjectRepo.save(member);
        }
        // Add notifications for teachers
        for (const teacher of selectedTeacher) {
            const teacherObj = JSON.parse(teacher.teacher);
            const notification = notificationRepo.create({
                description: `${project_eng} ได้ส่งคำขอให้ ${teacherObj.name} เป็น ${teacher.role} ประจำโครงงาน`,
                state_name: stateName,
                id_teacher: teacherObj.id,
                project_name_eng: project_eng,
                id_project: insertId
            });
            await notificationRepo.save(notification);
        }
        // Create project file entry
        const projectFile = fileRepo.create({
            id_project: insertId
        });
        await fileRepo.save(projectFile);
        res.send({
            status: true,
            message: 'Add Data Project to database Complete'
        });
        console.log('Add Data Project to database Complete');
    }
    catch (error) {
        console.error('State 1 demo error:', error);
        res.send({ status: false, message: error.message });
    }
});
// Cancel project
router.post('/cancel/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const stateName = 'เสนอหัวข้อโครงงาน';
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        const testProjectRepo = database_1.AppDataSource.getRepository(TestProject_1.TestProject);
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const fileRepo = database_1.AppDataSource.getRepository(TestProjectFile_1.TestProjectFile);
        await projectRepo.delete({ id: parseInt(idProject) });
        await testProjectRepo.delete({ id_project: parseInt(idProject) });
        await committeeRepo.delete({ project_id: parseInt(idProject) });
        await notificationRepo.delete({ id_project: parseInt(idProject), state_name: stateName });
        await fileRepo.delete({ id_project: parseInt(idProject) });
        res.send({ status: true, message: 'Cancel Project Complete' });
    }
    catch (error) {
        console.error('Cancel project error:', error);
        res.send({ status: false, message: error.message });
    }
});
// Edit project members
router.post('/edits/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { projectNameTH, projectNameENG, delStudents, addStudents } = req.body;
        const testProjectRepo = database_1.AppDataSource.getRepository(TestProject_1.TestProject);
        console.log(delStudents.length, addStudents.length, projectNameENG, projectNameTH);
        if (delStudents.length > 0 && addStudents.length === 0) {
            // Delete members
            const memberIds = delStudents.map((mem) => mem.id);
            await testProjectRepo.delete({
                members: memberIds,
                id_project: parseInt(idProject)
            });
            res.send({ status: true, message: 'Delete Members Complete' });
        }
        else if (addStudents.length > 0 && delStudents.length === 0) {
            // Add members
            for (const mem of addStudents) {
                const member = testProjectRepo.create({
                    project_name_th: projectNameTH,
                    project_name_eng: projectNameENG,
                    members: mem.id,
                    id_project: parseInt(idProject)
                });
                await testProjectRepo.save(member);
            }
            res.send({ status: true, message: 'Add Members Complete' });
        }
        else if (addStudents.length > 0 && delStudents.length > 0) {
            // Delete and add members
            const memberIds = delStudents.map((mem) => mem.id);
            await testProjectRepo.delete({
                members: memberIds,
                id_project: parseInt(idProject)
            });
            for (const mem of addStudents) {
                const member = testProjectRepo.create({
                    project_name_th: projectNameTH,
                    project_name_eng: projectNameENG,
                    members: mem.id,
                    id_project: parseInt(idProject)
                });
                await testProjectRepo.save(member);
            }
            res.send({
                status: true,
                message: 'Add AND Delete Members Complete'
            });
        }
    }
    catch (error) {
        console.error('Edit project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Change teachers for state 1
router.post('/state-1/change/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { changeTeacher, rejectTeacher, project_eng } = req.body;
        const stateName = 'เสนอหัวข้อโครงงาน';
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        // Delete old rejected teachers
        for (const teacher of rejectTeacher) {
            await committeeRepo.delete({
                id_teacher: teacher.id_teacher,
                project_id: parseInt(idProject),
                status: 2
            });
        }
        // Add new teachers
        for (const teacher of changeTeacher) {
            const committee = committeeRepo.create({
                committee_name: teacher.teacher.name,
                role: teacher.role,
                id_teacher: teacher.teacher.id,
                project_name_eng: project_eng,
                project_id: parseInt(idProject)
            });
            await committeeRepo.save(committee);
            // Add notification
            const notification = notificationRepo.create({
                description: `${project_eng} ได้ส่งคำขอให้ ${teacher.teacher.name} เป็น ${teacher.role} ประจำโครงงาน`,
                state_name: stateName,
                id_teacher: teacher.teacher.id,
                project_name_eng: project_eng,
                id_project: parseInt(idProject)
            });
            await notificationRepo.save(notification);
        }
        res.send({ status: true, message: 'Change Teacher Complete' });
        console.log(idProject);
    }
    catch (error) {
        console.error('Change teacher error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get teachers for state 5 exam results
router.get('/get-teacher-state5/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const results = await database_1.AppDataSource
            .createQueryBuilder()
            .select([
            'committee_project.committee_name',
            'committee_project.role',
            'committee_project.id_teacher',
            "'' AS exam_value",
            "'' AS exam_detail"
        ])
            .from('committee_project', 'committee_project')
            .where('project_id = :idProject', { idProject })
            .orderBy('committee_project.role', 'DESC')
            .getRawMany();
        res.send({ status: true, results: results });
    }
    catch (error) {
        console.error('Get teacher state5 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Submit results for state 5 (mid exam)
router.post('/results-state5/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { teachers, project_eng } = req.body;
        const stateName = 'บันทึกผลการสอบหัวข้อโครงงาน';
        console.log(teachers);
        const midExamRepo = database_1.AppDataSource.getRepository(MidExamResult_1.MidExamResult);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        // Add exam results
        for (const teacher of teachers) {
            const examResult = midExamRepo.create({
                exam_value: teacher.exam_value,
                exam_details: teacher.exam_detail,
                id_project: parseInt(idProject),
                id_teacher: teacher.id_teacher
            });
            await midExamRepo.save(examResult);
            // Add notification
            const notification = notificationRepo.create({
                description: ` ${project_eng} ได้ส่งแบบบันทึกผลการสอบหัวข้อโครงงานให้ ${teacher.committee_name} ตรวจสอบ `,
                state_name: stateName,
                id_teacher: teacher.id_teacher,
                id_project: parseInt(idProject)
            });
            await notificationRepo.save(notification);
        }
        res.send({ status: true, message: 'Results submitted' });
    }
    catch (error) {
        console.error('Results state5 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Request assessment for state 6
router.post('/state-6-asses/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { idTeacher, teacherName, project_eng, project_th } = req.body;
        const stateName = 'ขอประเมินความก้าวหน้าของโครงงาน';
        const description = `${project_eng} ได้ส่งคำขอให้อาจารย์ที่ปรึกษาประจำ ${project_th} (${project_eng}) ประเมินความก้าวหน้าของโครงงาน `;
        console.log(description, idProject, idTeacher, teacherName);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const notification = notificationRepo.create({
            description,
            state_name: stateName,
            id_teacher: idTeacher,
            id_project: parseInt(idProject)
        });
        await notificationRepo.save(notification);
        res.send({ status: true, message: 'Send Asses Complete' });
    }
    catch (error) {
        console.error('State 6 asses error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get assessment feedback
router.get('/asses-feedback/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const assesRepo = database_1.AppDataSource.getRepository(Asses_1.Asses);
        const results = await assesRepo.find({
            where: { id_project: parseInt(idProject) }
        });
        if (results.length === 0) {
            res.status(404).send('no data available!');
            return;
        }
        res.send({ status: true, results: results[0] });
    }
    catch (error) {
        console.error('Get asses feedback error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Update to next stage
router.put('/next-stage/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        console.log(idProject);
        await database_1.AppDataSource.query('UPDATE test_data_project SET state = state + 1 WHERE id = ?', [idProject]);
        res.send({ status: true, message: 'Update Stage' });
    }
    catch (error) {
        console.error('Next stage error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Request test for state 7
router.post('/state-7-test/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { idTeacher, teacherName, project_eng } = req.body;
        const stateName = 'ขอสอบโครงงาน';
        const description = `${project_eng} ได้ส่งคำขอสอบโครงงานให้ ${teacherName} ได้ตรวจสอบ`;
        console.log(description, idProject, idTeacher, teacherName);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        const notification = notificationRepo.create({
            description,
            state_name: stateName,
            id_teacher: idTeacher,
            id_project: parseInt(idProject)
        });
        await notificationRepo.save(notification);
        res.send({ status: true, message: 'Send Test Complete' });
    }
    catch (error) {
        console.error('State 7 test error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get test feedback
router.get('/get-test-feedback/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const testAssessRepo = database_1.AppDataSource.getRepository(TestAssess_1.TestAssess);
        const results = await testAssessRepo
            .createQueryBuilder('test_assess')
            .where('id_project = :idProject', { idProject })
            .orderBy('id', 'DESC')
            .getMany();
        if (results.length === 0) {
            res.send({
                status: true,
                message: 'Get test feedback complete',
                results: { test_feedback: '' }
            });
        }
        else {
            res.send({
                status: true,
                message: 'Get test feedback complete',
                results: results[0]
            });
        }
    }
    catch (error) {
        console.error('Get test feedback error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Back to previous stage
router.put('/back-to-stage/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { state } = req.body;
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        const testAssessRepo = database_1.AppDataSource.getRepository(TestAssess_1.TestAssess);
        await projectRepo.update({ id: parseInt(idProject) }, { state: state, test_status: 0 });
        await testAssessRepo.delete({ id_project: parseInt(idProject) });
        res.send({ status: true, message: 'Back to Stage8 complete' });
    }
    catch (error) {
        console.error('Back to stage error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get teachers for state 10 (final exam)
router.get('/get-teacher-state10/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const results = await database_1.AppDataSource
            .createQueryBuilder()
            .select([
            'committee_project.committee_name',
            'committee_project.role',
            'committee_project.id_teacher',
            "'' AS exam_value",
            "'' AS exam_detail"
        ])
            .from('committee_project', 'committee_project')
            .where('project_id = :idProject', { idProject })
            .orderBy('committee_project.role', 'DESC')
            .getRawMany();
        res.send({ status: true, results: results });
    }
    catch (error) {
        console.error('Get teacher state10 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Submit results for state 10 (final exam)
router.post('/results-state10/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { teachers, project_eng } = req.body;
        const stateName = 'บันทึกผลการสอบโครงงาน';
        console.log(teachers);
        const finalExamRepo = database_1.AppDataSource.getRepository(FinalExamResult_1.FinalExamResult);
        const notificationRepo = database_1.AppDataSource.getRepository(Notification_1.Notification);
        // Add exam results
        for (const teacher of teachers) {
            const examResult = finalExamRepo.create({
                exam_value: teacher.exam_value,
                exam_details: teacher.exam_detail,
                id_project: parseInt(idProject),
                id_teacher: teacher.id_teacher
            });
            await finalExamRepo.save(examResult);
            // Add notification
            const notification = notificationRepo.create({
                description: ` ${project_eng} ได้ส่งแบบบันทึกผลการสอบหัวข้อโครงงานให้ ${teacher.committee_name} ตรวจสอบ `,
                state_name: stateName,
                id_teacher: teacher.id_teacher,
                id_project: parseInt(idProject)
            });
            await notificationRepo.save(notification);
        }
        console.log('Results submitted');
        res.send({ status: true, message: 'Results submitted' });
    }
    catch (error) {
        console.error('Results state10 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get request status for state 2
router.get('/get-request-state2/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const results = await committeeRepo.find({
            where: { project_id: parseInt(idProject) }
        });
        if (results.length === 0) {
            res.status(404).send('No committees found');
            return;
        }
        const teacherStatus = results.map((result) => result.status || 0);
        const checkIsZero = teacherStatus.every((status) => status === 0);
        const checkIsOne = teacherStatus.every((status) => status === 1);
        const checkIsIfTwo = teacherStatus.some((status) => status === 2);
        res.send({
            status: true,
            data_request: results,
            checkSubmitAll: checkIsZero,
            checkNext: checkIsOne,
            checkReject: checkIsIfTwo,
            message: 'get request state2 complete'
        });
    }
    catch (error) {
        console.error('Get request state2 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get rejected teachers
router.get('/reject-teacher/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const results = await committeeRepo.find({
            where: { status: 2, project_id: parseInt(idProject) }
        });
        res.send(results);
    }
    catch (error) {
        console.error('Get reject teacher error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get committees for state 6
router.get('/get-committees-state6/:idP', async (req, res) => {
    try {
        const { idP } = req.params;
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const results = await committeeRepo.find({
            where: { project_id: parseInt(idP) }
        });
        if (results.length === 0) {
            res.send('No data in this id!');
            return;
        }
        const teacherStatus = results.map((t) => t.status_state5);
        const nextStage = teacherStatus.every((status) => status === 1);
        res.send({ results, nextStage });
    }
    catch (error) {
        console.error('Get committees state6 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get logbook
router.get('/get-logbook/:idP/:logbook', async (req, res) => {
    try {
        const { idP, logbook } = req.params;
        const logbookRepo = database_1.AppDataSource.getRepository(Logbook_1.Logbook);
        const results = await logbookRepo.find({
            where: { id_project: parseInt(idP), number: parseInt(logbook) }
        });
        if (results.length === 0) {
            res.status(404).send('Logbook not found');
            return;
        }
        res.send({ status: 'Ok', results: results[0] });
    }
    catch (error) {
        console.error('Get logbook error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Delete project (move to history)
router.post('/delete-project/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { projectData, committees, members } = req.body;
        // Insert into history tables
        await database_1.AppDataSource.query('INSERT INTO test_history_project_data (project_name_eng, project_name_th, project_id) VALUES (?, ?, ?)', [projectData.project_name_eng, projectData.project_name_th, projectData.project_id]);
        const historyResult = await database_1.AppDataSource.query('SELECT LAST_INSERT_ID() as id');
        const historyId = historyResult[0].id;
        // Insert committees history
        for (const c of committees) {
            await database_1.AppDataSource.query('INSERT INTO test_history_committees (id_project, id_committee, role) VALUES (?, ?, ?)', [historyId, parseInt(c.id_teacher), c.role]);
        }
        // Insert members history
        for (const m of members) {
            await database_1.AppDataSource.query('INSERT INTO test_history_members (id_project, id_member) VALUES (?, ?)', [historyId, parseInt(m.id)]);
        }
        // Delete actual data
        await database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject).delete({ id: parseInt(idProject) });
        await database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject).delete({ project_id: parseInt(idProject) });
        await database_1.AppDataSource.getRepository(TestProject_1.TestProject).delete({ id_project: parseInt(idProject) });
        await database_1.AppDataSource.getRepository(TestProjectFile_1.TestProjectFile).delete({ id_project: parseInt(idProject) });
        res.send({ status: true, message: 'Project deleted and moved to history' });
    }
    catch (error) {
        console.error('Delete project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get mid exam results
router.get('/mid-exam-result/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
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
            exam_result: results
        });
    }
    catch (error) {
        console.error('Get mid exam result error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get final exam results
router.get('/final-exam-result/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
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
            exam_result: results
        });
    }
    catch (error) {
        console.error('Get final exam result error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get assessment results
router.get('/get-asses-results/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const assesRepo = database_1.AppDataSource.getRepository(Asses_1.Asses);
        const assesProject = await assesRepo.findOne({
            where: { id_project: parseInt(idProject) }
        });
        const assesMember = await database_1.AppDataSource
            .createQueryBuilder()
            .select([
            'asses_student.id_student',
            'asses_student.student1',
            'asses_student.student2',
            'asses_student.student3',
            'asses_student.student4',
            "CONCAT(test_students.prefix_th, ' ', test_students.student_name_th, ' ', test_students.student_lastname_th) AS name"
        ])
            .from('asses_student', 'asses_student')
            .innerJoin('test_students', 'test_students', 'asses_student.id_student = test_students.student_id')
            .where('asses_student.id_project = :idProject', { idProject })
            .getRawMany();
        res.send({ asses_project: assesProject, asses_member: assesMember });
    }
    catch (error) {
        console.error('Get asses results error:', error);
        res.status(500).send(error);
    }
});
// Get final assessment
router.get('/get-asses-final/:idProject/:time', async (req, res) => {
    try {
        const { idProject, time } = req.params;
        const finalAssessRepo = database_1.AppDataSource.getRepository(FinalAssess_1.FinalAssess);
        const results = await finalAssessRepo.find({
            where: { id_project: parseInt(idProject), times: parseInt(time) }
        });
        res.send(results);
    }
    catch (error) {
        console.error('Get asses final error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get research projects
router.get('/research', async (req, res) => {
    try {
        const results = await database_1.AppDataSource.query('SELECT * FROM test_research');
        res.send(results);
    }
    catch (error) {
        console.error('Get research error:', error);
        res.status(500).send(error);
    }
});
// Download research file
router.post('/research-download', (req, res) => {
    try {
        const file = req.body.file;
        const filePath = path.join(global.__basedir || '', 'public/uploads/', file);
        console.log(file);
        res.download(filePath, (err) => {
            if (err) {
                res.status(500).send({
                    message: 'File can not be downloaded: ' + err
                });
            }
        });
    }
    catch (error) {
        console.error('Research download error:', error);
        res.status(500).send('Server error');
    }
});
// Add project to research
router.post('/research/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const fileResult = await database_1.AppDataSource.query('SELECT final_file FROM test_project_file WHERE id_project = ?; SELECT * FROM test_data_project WHERE id = ?', [idProject, idProject]);
        if (fileResult[0].length === 0 && fileResult[1].length === 0) {
            res.send('No data');
            return;
        }
        await database_1.AppDataSource.query('INSERT INTO test_research(id_project, file_project, project_name_th, project_name_eng, project_description) VALUES (?, ?, ?, ?, ?)', [
            idProject,
            fileResult[0][0].final_file,
            fileResult[1][0].project_name_th,
            fileResult[1][0].project_name_eng,
            fileResult[1][0].project_description
        ]);
        res.send('Add data Complete');
    }
    catch (error) {
        console.error('Research add error:', error);
        res.status(500).send(error);
    }
});
exports.default = router;
//# sourceMappingURL=finalProject.js.map