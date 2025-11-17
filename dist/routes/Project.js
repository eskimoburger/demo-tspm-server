"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const TestProject_1 = require("../entities/TestProject");
const TestDataProject_1 = require("../entities/TestDataProject");
const CommitteeProject_1 = require("../entities/CommitteeProject");
const StudentProject_1 = require("../entities/StudentProject");
const TestStudent_1 = require("../entities/TestStudent");
const MidExamResult_1 = require("../entities/MidExamResult");
const FinalExamResult_1 = require("../entities/FinalExamResult");
const Asses_1 = require("../entities/Asses");
const AssesStudent_1 = require("../entities/AssesStudent");
const TestAssess_1 = require("../entities/TestAssess");
const FinalAssess_1 = require("../entities/FinalAssess");
const Logbook_1 = require("../entities/Logbook");
const Waiting_1 = require("../entities/Waiting");
const Notification_1 = require("../entities/Notification");
const router = (0, express_1.Router)();
// Repository instances
const testProjectRepo = () => database_1.AppDataSource.getRepository(TestProject_1.TestProject);
const testDataProjectRepo = () => database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
const committeeProjectRepo = () => database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
const studentProjectRepo = () => database_1.AppDataSource.getRepository(StudentProject_1.StudentProject);
const testStudentRepo = () => database_1.AppDataSource.getRepository(TestStudent_1.TestStudent);
const midExamResultRepo = () => database_1.AppDataSource.getRepository(MidExamResult_1.MidExamResult);
const finalExamResultRepo = () => database_1.AppDataSource.getRepository(FinalExamResult_1.FinalExamResult);
const assesRepo = () => database_1.AppDataSource.getRepository(Asses_1.Asses);
const assesStudentRepo = () => database_1.AppDataSource.getRepository(AssesStudent_1.AssesStudent);
const testAssessRepo = () => database_1.AppDataSource.getRepository(TestAssess_1.TestAssess);
const finalAssessRepo = () => database_1.AppDataSource.getRepository(FinalAssess_1.FinalAssess);
const logbookRepo = () => database_1.AppDataSource.getRepository(Logbook_1.Logbook);
const waitingRepo = () => database_1.AppDataSource.getRepository(Waiting_1.Waiting);
const notificationRepo = () => database_1.AppDataSource.getRepository(Notification_1.Notification);
// POST /addproject - Add new project
router.post('/addproject', async (req, res) => {
    try {
        const { project_th, project_eng, members } = req.body;
        const project = testProjectRepo().create({
            project_name_th: project_th,
            project_name_eng: project_eng,
            members,
            id_project: 0,
            status: 0,
            state: 0
        });
        const result = await testProjectRepo().save(project);
        res.send(result);
    }
    catch (err) {
        console.error('Error adding project:', err);
        res.status(500).send({ error: 'Failed to add project' });
    }
});
// POST /addprojecttest - Add test project
router.post('/addprojecttest', async (req, res) => {
    try {
        const { project_th, project_eng } = req.body;
        const project = testProjectRepo().create({
            project_name_th: project_th,
            project_name_eng: project_eng,
            members: '',
            id_project: 0
        });
        const result = await testProjectRepo().save(project);
        res.send(result);
    }
    catch (err) {
        console.error('Error adding test project:', err);
        res.status(500).send({ error: 'Failed to add test project' });
    }
});
// POST /addstudentproject - Add student to project
router.post('/addstudentproject', async (req, res) => {
    try {
        const { project_th, project_eng, student_name } = req.body;
        const studentProject = studentProjectRepo().create({
            project_name_th: project_th,
            student_name,
            project_name_eng: project_eng
        });
        const result = await studentProjectRepo().save(studentProject);
        res.send(result);
    }
    catch (err) {
        console.error('Error adding student to project:', err);
        res.status(500).send({ error: 'Failed to add student to project' });
    }
});
// POST /addcommitproject - Add committee to project
router.post('/addcommitproject', async (req, res) => {
    try {
        const { committee_name, role, id_teacher, project_eng } = req.body;
        const committee = committeeProjectRepo().create({
            committee_name,
            role,
            id_teacher,
            project_name_eng: project_eng,
            project_id: 0,
            status: 0
        });
        const result = await committeeProjectRepo().save(committee);
        res.send(result);
    }
    catch (err) {
        console.error('Error adding committee to project:', err);
        res.status(500).send({ error: 'Failed to add committee to project' });
    }
});
// DELETE /deletecommitproject - Delete committee from project
router.delete('/deletecommitproject', async (req, res) => {
    try {
        const { id_teacher, project_eng } = req.body;
        await committeeProjectRepo()
            .createQueryBuilder()
            .delete()
            .where('id_teacher = :id_teacher', { id_teacher })
            .andWhere('project_name_eng = :project_eng', { project_eng })
            .execute();
        res.send('Committee deleted successfully');
    }
    catch (err) {
        console.error('Error deleting committee:', err);
        res.status(500).send({ error: 'Failed to delete committee' });
    }
});
// GET /getproject/:id - Get project by ID
router.get('/getproject/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const project = await testProjectRepo().findOne({
            where: { id_project: id }
        });
        if (!project) {
            return res.status(404).send({ error: 'Project not found' });
        }
        res.send({
            project_name_th: project.project_name_th,
            project_name_eng: project.project_name_eng
        });
    }
    catch (err) {
        console.error('Error getting project:', err);
        res.status(500).send({ error: 'Failed to get project' });
    }
});
// GET /getrequest/:id - Get committee requests by project name
router.get('/getrequest/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const committees = await committeeProjectRepo().find({
            where: { project_name_eng: id }
        });
        res.send(committees);
    }
    catch (err) {
        console.error('Error getting requests:', err);
        res.status(500).send({ error: 'Failed to get requests' });
    }
});
// GET /getmainproject/:projectname - Get main project data
router.get('/getmainproject/:projectname', async (req, res) => {
    try {
        const projectName = req.params.projectname;
        const project = await testDataProjectRepo().findOne({
            where: { project_name_eng: projectName }
        });
        if (!project) {
            return res.status(404).send({ error: 'Project not found' });
        }
        res.send(project);
    }
    catch (err) {
        console.error('Error getting main project:', err);
        res.status(500).send({ error: 'Failed to get main project' });
    }
});
// POST /addwait - Add waiting request
router.post('/addwait', async (req, res) => {
    try {
        const { project_th, committee_name, pos, username } = req.body;
        const waiting = waitingRepo().create({
            project_name_th: project_th,
            committee_name,
            pos,
            username_teacher: username
        });
        const result = await waitingRepo().save(waiting);
        res.send(result);
    }
    catch (err) {
        console.error('Error adding waiting request:', err);
        res.status(500).send({ error: 'Failed to add waiting request' });
    }
});
// PUT /nextstage/:projectid - Progress project to next stage
router.put('/nextstage/:projectid', async (req, res) => {
    try {
        const projectId = parseInt(req.params.projectid);
        await testDataProjectRepo()
            .createQueryBuilder()
            .update()
            .set({ state: () => 'state + 1' })
            .where('id = :projectId', { projectId })
            .execute();
        res.send({ message: 'UPDATE COMPLETE' });
    }
    catch (err) {
        console.error('Error updating stage:', err);
        res.status(500).send({ error: 'Failed to update stage' });
    }
});
// GET /testPush/:id_student - Get project by student ID
router.get('/testPush/:id_student', async (req, res) => {
    try {
        const id_student = req.params.id_student;
        const projects = await testProjectRepo().find({
            where: { members: id_student, status: 0 }
        });
        if (projects.length === 0) {
            return res.send({ status: false, message: 'No data' });
        }
        const projectNameEng = projects[0].project_name_eng;
        // Get project members with student details
        const members = await testProjectRepo()
            .createQueryBuilder('tp')
            .innerJoin('test_students', 'ts', 'tp.members = ts.student_id')
            .where('tp.project_name_eng = :projectNameEng', { projectNameEng })
            .select([
            'ts.student_id as id',
            'ts.prefix_th',
            'ts.student_name_th',
            'ts.student_lastname_th'
        ])
            .getRawMany();
        const projectMem = members.map(m => ({
            id: m.id,
            name: `${m.prefix_th} ${m.student_name_th} ${m.student_lastname_th}`
        }));
        // Get committee members
        const committees = await committeeProjectRepo().find({
            where: { project_name_eng: projectNameEng }
        });
        const teacher = committees.map(c => ({
            teacher_name: c.committee_name,
            role: c.role,
            id_teacher: c.id_teacher
        }));
        // Get project data
        const projectData = await testDataProjectRepo().findOne({
            where: { project_name_eng: projectNameEng }
        });
        if (!projectData) {
            return res.status(404).send({ error: 'Project data not found' });
        }
        res.status(200).send({
            status: true,
            message: 'pull data successful',
            project_th: projects[0].project_name_th,
            project_eng: projects[0].project_name_eng,
            state: projectData.state,
            logbook: projectData.logbook,
            id_project: projectData.project_id,
            members: projectMem,
            committees: teacher,
            description: projectData.project_description,
            idP: projectData.id,
            assesStatus: projectData.asses_status,
            testStatus: projectData.test_status,
            finalStatus: projectData.final_status,
            finalAsses: projectData.final_assess
        });
    }
    catch (err) {
        console.error('Error getting project by student:', err);
        res.status(500).send({ error: 'Failed to get project by student' });
    }
});
// GET /testPush/commits/:namep - Get committees by project name
router.get('/testPush/commits/:namep', async (req, res) => {
    try {
        const namep = req.params.namep;
        const committees = await committeeProjectRepo().find({
            where: { project_name_eng: namep }
        });
        if (committees.length === 0) {
            res.send([{ committee_name: null, pos: null }]);
        }
        else {
            res.send(committees);
        }
        console.log('Get Project By ' + namep + '!!!');
    }
    catch (err) {
        console.error('Error getting committees:', err);
        res.status(500).send({ error: 'Failed to get committees' });
    }
});
// GET /testPush/members/:namep - Get members by project name
router.get('/testPush/members/:namep', async (req, res) => {
    try {
        const namep = req.params.namep;
        const members = await studentProjectRepo()
            .createQueryBuilder('sp')
            .innerJoin('students', 's', 'sp.student_name = s.student_id')
            .where('sp.project_name_eng = :namep', { namep })
            .select([
            'sp.student_name',
            's.name_th',
            's.lastname_th'
        ])
            .getRawMany();
        if (members.length === 0) {
            res.send([{ student_name: null }]);
        }
        else {
            res.send(members);
        }
        console.log('Get Project By ' + namep + '!!!');
    }
    catch (err) {
        console.error('Error getting members:', err);
        res.status(500).send({ error: 'Failed to get members' });
    }
});
// POST /addprojectdatatest - Add project data
router.post('/addprojectdatatest', async (req, res) => {
    try {
        const { project_th, project_eng, project_des } = req.body;
        const projectData = testDataProjectRepo().create({
            project_name_th: project_th,
            project_name_eng: project_eng,
            project_description: project_des,
            project_id: 0,
            state: 0,
            logbook: 0
        });
        const result = await testDataProjectRepo().save(projectData);
        res.send(result);
        console.log('Update Complete');
    }
    catch (err) {
        console.error('Error adding project data:', err);
        res.status(500).send({ error: 'Failed to add project data' });
    }
});
// GET /rejectteacher/:idProject - Get rejected teachers
router.get('/rejectteacher/:idProject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idProject);
        const committees = await committeeProjectRepo().find({
            where: { status: 2, project_id: idProject }
        });
        res.send(committees);
        console.log('Update Complete');
    }
    catch (err) {
        console.error('Error getting rejected teachers:', err);
        res.status(500).send({ error: 'Failed to get rejected teachers' });
    }
});
// DELETE /deleterejectteacher - Delete rejected teachers
router.delete('/deleterejectteacher', async (req, res) => {
    try {
        await committeeProjectRepo()
            .createQueryBuilder()
            .delete()
            .where('status = :status', { status: 2 })
            .execute();
        res.send({ message: 'Delete Complete' });
        console.log('Delete Complete');
    }
    catch (err) {
        console.error('Error deleting rejected teachers:', err);
        res.status(500).send({ error: 'Failed to delete rejected teachers' });
    }
});
// GET /getprojectbyteacher/:id/:status - Get projects by teacher ID and role status
router.get('/getprojectbyteacher/:id/:status', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const status = parseInt(req.params.status);
        const queryBuilder = committeeProjectRepo()
            .createQueryBuilder('cp')
            .innerJoin('test_data_project', 'tdp', 'cp.project_id = tdp.id')
            .select([
            'tdp.project_id',
            'tdp.state',
            'tdp.project_name_th AS project_th',
            'tdp.id'
        ])
            .where('cp.id_teacher = :id', { id });
        if (status === 2) {
            queryBuilder.andWhere("cp.role = 'อาจารย์ที่ปรึกษา'");
        }
        else if (status === 3) {
            queryBuilder.andWhere("cp.role = 'อาจารย์ที่ปรึกษาร่วม'");
        }
        else if (status === 4) {
            queryBuilder.andWhere("cp.role = 'กรรมการ'");
        }
        const results = await queryBuilder.getRawMany();
        res.send(results);
    }
    catch (err) {
        console.error('Error getting projects by teacher:', err);
        res.status(500).send({ error: 'Failed to get projects by teacher' });
    }
});
// GET /getprojectbyname/:name - Get project by project name
router.get('/getprojectbyname/:name', async (req, res) => {
    try {
        const name = req.params.name;
        // Get project members with student details
        const members = await testProjectRepo()
            .createQueryBuilder('tp')
            .innerJoin('test_students', 'ts', 'tp.members = ts.student_id')
            .where('tp.project_name_eng = :name', { name })
            .select([
            'ts.student_id as id',
            'ts.prefix_th',
            'ts.student_name_th',
            'ts.student_lastname_th',
            'tp.project_name_th',
            'tp.project_name_eng',
            'tp.state'
        ])
            .getRawMany();
        if (members.length === 0) {
            return res.status(404).send({ error: 'Project not found' });
        }
        const projectMem = members.map(m => ({
            id: m.id,
            name: `${m.prefix_th} ${m.student_name_th} ${m.student_lastname_th}`
        }));
        // Get committee members
        const committees = await committeeProjectRepo().find({
            where: { project_name_eng: name }
        });
        const teacher = committees.map(c => ({
            teacher_name: c.committee_name,
            role: c.role,
            status: c.status,
            id_teacher: c.id_teacher
        }));
        // Get project data
        const projectData = await testDataProjectRepo().findOne({
            where: { project_name_eng: name }
        });
        if (!projectData) {
            return res.status(404).send({ error: 'Project data not found' });
        }
        res.send({
            project_th: members[0].project_name_th,
            project_eng: members[0].project_name_eng,
            state: members[0].state,
            logbook: projectData.logbook,
            id_project: projectData.project_id,
            name: projectMem,
            teachers: teacher,
            description: projectData.project_description
        });
    }
    catch (err) {
        console.error('Error getting project by name:', err);
        res.status(500).send({ error: 'Failed to get project by name' });
    }
});
// GET /getallproject - Get all projects
router.get('/getallproject', async (req, res) => {
    try {
        const projects = await testDataProjectRepo().find();
        res.send(projects);
        console.log('Get all projects complete');
    }
    catch (err) {
        console.error('Error getting all projects:', err);
        res.status(500).send({ error: 'Failed to get all projects' });
    }
});
// PUT /submitted/:project_name/:id - Submit project approval
router.put('/submitted/:project_name/:id', async (req, res) => {
    try {
        const { id, project_name } = req.params;
        const idTeacher = parseInt(id);
        await committeeProjectRepo()
            .createQueryBuilder()
            .update()
            .set({ status: 1 })
            .where('id_teacher = :idTeacher', { idTeacher })
            .andWhere('project_name_eng = :project_name', { project_name })
            .execute();
        res.send({ message: 'submitted complete' });
    }
    catch (err) {
        console.error('Error submitting approval:', err);
        res.status(500).send({ error: 'Failed to submit approval' });
    }
});
// PUT /rejected/:project_name/:id - Reject project
router.put('/rejected/:project_name/:id', async (req, res) => {
    try {
        const { id, project_name } = req.params;
        const idTeacher = parseInt(id);
        await committeeProjectRepo()
            .createQueryBuilder()
            .update()
            .set({ status: 2 })
            .where('id_teacher = :idTeacher', { idTeacher })
            .andWhere('project_name_eng = :project_name', { project_name })
            .execute();
        res.send({ message: 'reject complete' });
    }
    catch (err) {
        console.error('Error rejecting project:', err);
        res.status(500).send({ error: 'Failed to reject project' });
    }
});
// PUT /updateidbyname/:project_name - Update project ID by name (transaction)
router.put('/updateidbyname/:project_name', async (req, res) => {
    const queryRunner = database_1.AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
        const { id_project, projectName } = req.body;
        const project_name = req.params.project_name;
        // Update test_project
        await queryRunner.manager
            .createQueryBuilder()
            .update(TestProject_1.TestProject)
            .set({ id_project })
            .where('project_name_eng = :project_name', { project_name })
            .execute();
        // Update test_data_project
        await queryRunner.manager
            .createQueryBuilder()
            .update(TestDataProject_1.TestDataProject)
            .set({ project_id: id_project })
            .where('project_name_eng = :project_name', { project_name })
            .execute();
        // Update committee_project
        await queryRunner.manager
            .createQueryBuilder()
            .update(CommitteeProject_1.CommitteeProject)
            .set({ project_id: id_project })
            .where('project_name_eng = :project_name', { project_name })
            .execute();
        await queryRunner.commitTransaction();
        const str = id_project.toString().padStart(2, '0');
        const id_project_new = 'CPE' + str;
        res.send({
            message: `Update ID ${id_project_new} in ${project_name} Successful!!`
        });
    }
    catch (err) {
        await queryRunner.rollbackTransaction();
        console.error('Error updating project ID:', err);
        res.status(500).send({ error: 'Failed to update project ID' });
    }
    finally {
        await queryRunner.release();
    }
});
// POST /examresult - Add mid-term exam result
router.post('/examresult', async (req, res) => {
    try {
        const { exam_value, exam_details, id_project, id_teacher } = req.body;
        const examResult = midExamResultRepo().create({
            exam_value,
            exam_details,
            id_project,
            id_teacher,
            exam_status: 0
        });
        await midExamResultRepo().save(examResult);
        res.send('Post Result Exam Complete!!');
    }
    catch (err) {
        console.error('Error adding exam result:', err);
        res.status(500).send({ error: 'Failed to add exam result' });
    }
});
// GET /examresult/:id - Get mid-term exam results
router.get('/examresult/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const results = await midExamResultRepo()
            .createQueryBuilder('mer')
            .innerJoin('committee_project', 'cp', 'mer.id_teacher = cp.id_teacher')
            .where('cp.project_id = :id', { id })
            .andWhere('mer.id_project = :id', { id })
            .select([
            'mer.exam_status',
            'mer.id_teacher',
            'mer.exam_value',
            'mer.exam_details',
            'cp.committee_name',
            'cp.role',
            'cp.project_name_eng',
            'cp.project_id'
        ])
            .getRawMany();
        const project = await testDataProjectRepo().findOne({
            where: { id }
        });
        res.send({
            results,
            project
        });
    }
    catch (err) {
        console.error('Error getting exam results:', err);
        res.status(500).send({ error: 'Failed to get exam results' });
    }
});
// PUT /examresult/:idTeacher - Update exam result
router.put('/examresult/:idTeacher', async (req, res) => {
    try {
        const idTeacher = parseInt(req.params.idTeacher);
        const { idProject, edit } = req.body;
        await midExamResultRepo()
            .createQueryBuilder()
            .update()
            .set({
            exam_details: () => `CONCAT(exam_details, '${edit}')`,
            exam_status: 1
        })
            .where('id_teacher = :idTeacher', { idTeacher })
            .andWhere('id_project = :idProject', { idProject })
            .execute();
        res.send('update exam result !!');
    }
    catch (err) {
        console.error('Error updating exam result:', err);
        res.status(500).send({ error: 'Failed to update exam result' });
    }
});
// PUT /updateresult/:id - Update exam result status
router.put('/updateresult/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        await midExamResultRepo()
            .createQueryBuilder()
            .update()
            .set({ exam_status: 1 })
            .where('id_teacher = :id', { id })
            .execute();
        res.send('accept exam result !!');
    }
    catch (err) {
        console.error('Error updating exam result status:', err);
        res.status(500).send({ error: 'Failed to update exam result status' });
    }
});
// GET /asses/:id - Get assessment data
router.get('/asses/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const asses = await assesRepo().find({
            where: { id_project: id }
        });
        const assesStudent = await assesStudentRepo()
            .createQueryBuilder('as')
            .innerJoin('test_students', 'ts', 'as.id_student = ts.student_id')
            .where('as.id_project = :id', { id })
            .select([
            'as.id_student',
            'as.student1',
            'as.student2',
            'as.student3',
            'as.student4',
            'ts.prefix_th',
            'ts.student_name_th',
            'ts.student_lastname_th'
        ])
            .getRawMany();
        const projectData = await testDataProjectRepo().find({
            where: { id }
        });
        res.send({
            asses,
            asses_student: assesStudent,
            project_data: projectData
        });
    }
    catch (err) {
        console.error('Error getting assessment:', err);
        res.status(500).send({ error: 'Failed to get assessment' });
    }
});
// POST /asses_student - Add student assessment (legacy - not used)
router.post('/asses_student', async (req, res) => {
    try {
        const { id_student, student1, student2, student3, student4, student_name } = req.body;
        const assesStudent = assesStudentRepo().create({
            id_student,
            student1,
            student2,
            student3,
            student4,
            id_project: 0
        });
        await assesStudentRepo().save(assesStudent);
        res.send('insert into asses student complete');
    }
    catch (err) {
        console.error('Error adding student assessment:', err);
        res.status(500).send({ error: 'Failed to add student assessment' });
    }
});
// PUT /update/:id - Update project state (legacy)
router.put('/update/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        await testProjectRepo()
            .createQueryBuilder()
            .update()
            .set({ state: () => 'state + 1' })
            .where('id_project = :id', { id })
            .execute();
        res.send('Update Complete');
    }
    catch (err) {
        console.error('Error updating state:', err);
        res.status(500).send({ error: 'Failed to update state' });
    }
});
// GET /allproject - Get all projects
router.get('/allproject', async (req, res) => {
    try {
        const projects = await testDataProjectRepo().find();
        res.send(projects);
    }
    catch (err) {
        console.error('Error getting all projects:', err);
        res.status(500).send({ error: 'Failed to get all projects' });
    }
});
// DELETE /deleterejecteacher/:idteacher - Delete rejected teacher
router.delete('/deleterejecteacher/:idteacher', async (req, res) => {
    try {
        const id_teacher = parseInt(req.params.idteacher);
        const { project } = req.body;
        await committeeProjectRepo()
            .createQueryBuilder()
            .delete()
            .where('id_teacher = :id_teacher', { id_teacher })
            .andWhere('project_name_eng = :project', { project })
            .execute();
        res.send('delete teacher from project complete');
        console.log(id_teacher, project);
    }
    catch (err) {
        console.error('Error deleting rejected teacher:', err);
        res.status(500).send({ error: 'Failed to delete rejected teacher' });
    }
});
// PUT /editid/:idprimary - Edit project ID (transaction)
router.put('/editid/:idprimary', async (req, res) => {
    const queryRunner = database_1.AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
        const { idProject, projectName } = req.body;
        const idPrimary = parseInt(req.params.idprimary);
        // Update test_data_project
        await queryRunner.manager
            .createQueryBuilder()
            .update(TestDataProject_1.TestDataProject)
            .set({ project_id: idProject })
            .where('id = :idPrimary', { idPrimary })
            .execute();
        // Update committee_project
        await queryRunner.manager
            .createQueryBuilder()
            .update(CommitteeProject_1.CommitteeProject)
            .set({ project_id: idPrimary })
            .where('project_name_eng = :projectName', { projectName })
            .execute();
        // Update test_project
        await queryRunner.manager
            .createQueryBuilder()
            .update(TestProject_1.TestProject)
            .set({ id_project: idPrimary })
            .where('project_name_eng = :projectName', { projectName })
            .execute();
        await queryRunner.commitTransaction();
        res.send('update complete!');
    }
    catch (err) {
        await queryRunner.rollbackTransaction();
        console.error('Error editing project ID:', err);
        res.status(500).send({ error: 'Failed to edit project ID' });
    }
    finally {
        await queryRunner.release();
    }
});
// GET /getcommittee/:idP - Get committee by project ID
router.get('/getcommittee/:idP', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idP);
        const committees = await committeeProjectRepo().find({
            where: { project_id: idProject }
        });
        res.send(committees);
    }
    catch (err) {
        console.error('Error getting committee:', err);
        res.status(500).send({ error: 'Failed to get committee' });
    }
});
// GET /showfile/:idproject - Show file URL for state 3
router.get('/showfile/:idproject', async (req, res) => {
    try {
        const idProject = req.params.idproject;
        const fullUrl = `${req.protocol}://${req.get('host')}/${idProject}/state3file.pdf`;
        res.send(fullUrl);
    }
    catch (err) {
        console.error('Error showing file:', err);
        res.status(500).send({ error: 'Failed to show file' });
    }
});
// GET /showfilestate9/:idproject - Show file URL for state 9
router.get('/showfilestate9/:idproject', async (req, res) => {
    try {
        const idProject = req.params.idproject;
        const fullUrl = `${req.protocol}://${req.get('host')}/${idProject}/state9file.pdf`;
        res.send(fullUrl);
    }
    catch (err) {
        console.error('Error showing state 9 file:', err);
        res.status(500).send({ error: 'Failed to show state 9 file' });
    }
});
// GET /showfilefinalstate/:idproject - Show final file URL
router.get('/showfilefinalstate/:idproject', async (req, res) => {
    try {
        const idProject = req.params.idproject;
        const fullUrl = `${req.protocol}://${req.get('host')}/${idProject}/finalfile.pdf`;
        res.send(fullUrl);
    }
    catch (err) {
        console.error('Error showing final file:', err);
        res.status(500).send({ error: 'Failed to show final file' });
    }
});
// PUT /validationstate3/:idproject - Validate state 3
router.put('/validationstate3/:idproject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idproject);
        const { idTeacher } = req.body;
        await committeeProjectRepo()
            .createQueryBuilder()
            .update()
            .set({ status_state3: 1 })
            .where('project_id = :idProject', { idProject })
            .andWhere('id_teacher = :idTeacher', { idTeacher })
            .execute();
        res.send('ValidationState3 Complete');
    }
    catch (err) {
        console.error('Error validating state 3:', err);
        res.status(500).send({ error: 'Failed to validate state 3' });
    }
});
// PUT /validationstate5/:idproject - Validate state 5
router.put('/validationstate5/:idproject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idproject);
        const { idTeacher } = req.body;
        await committeeProjectRepo()
            .createQueryBuilder()
            .update()
            .set({ status_state5: 1 })
            .where('project_id = :idProject', { idProject })
            .andWhere('id_teacher = :idTeacher', { idTeacher })
            .execute();
        res.send('ValidationState5 Complete');
    }
    catch (err) {
        console.error('Error validating state 5:', err);
        res.status(500).send({ error: 'Failed to validate state 5' });
    }
});
// POST /studentasses/:idProject - Add student assessment
router.post('/studentasses/:idProject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idProject);
        const { idStudent } = req.body;
        const assesStudent = assesStudentRepo().create({
            id_student: idStudent,
            id_project: idProject
        });
        const result = await assesStudentRepo().save(assesStudent);
        res.send(result);
    }
    catch (err) {
        console.error('Error adding student assessment:', err);
        res.status(500).send({ error: 'Failed to add student assessment' });
    }
});
// POST /asses/:idProject - Add assessment
router.post('/asses/:idProject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idProject);
        const asses = assesRepo().create({
            id_project: idProject
        });
        const result = await assesRepo().save(asses);
        res.send(result);
    }
    catch (err) {
        console.error('Error adding assessment:', err);
        res.status(500).send({ error: 'Failed to add assessment' });
    }
});
// PUT /asses/:idProject - Update assessment (transaction)
router.put('/asses/:idProject', async (req, res) => {
    const queryRunner = database_1.AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
        const idProject = parseInt(req.params.idProject);
        const { asses1, asses2, asses3, asses4, asses5, feedback, assesStatus } = req.body;
        // Update asses
        await queryRunner.manager
            .createQueryBuilder()
            .update(Asses_1.Asses)
            .set({ asses1, asses2, asses3, asses4, asses5, feedback })
            .where('id_project = :idProject', { idProject })
            .execute();
        // Update test_data_project
        await queryRunner.manager
            .createQueryBuilder()
            .update(TestDataProject_1.TestDataProject)
            .set({ asses_status: assesStatus })
            .where('id = :idProject', { idProject })
            .execute();
        await queryRunner.commitTransaction();
        res.send({ message: 'Assessment updated successfully' });
    }
    catch (err) {
        await queryRunner.rollbackTransaction();
        console.error('Error updating assessment:', err);
        res.status(500).send({ error: 'Failed to update assessment' });
    }
    finally {
        await queryRunner.release();
    }
});
// PUT /asses_student/:idProject - Update student assessment
router.put('/asses_student/:idProject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idProject);
        const { idStudent, student1, student2, student3, student4 } = req.body;
        await assesStudentRepo()
            .createQueryBuilder()
            .update()
            .set({ student1, student2, student3, student4 })
            .where('id_project = :idProject', { idProject })
            .andWhere('id_student = :idStudent', { idStudent })
            .execute();
        res.send('hello1');
    }
    catch (err) {
        console.error('Error updating student assessment:', err);
        res.status(500).send({ error: 'Failed to update student assessment' });
    }
});
// POST /logbook/:idProject - Add logbook entry (transaction)
router.post('/logbook/:idProject', async (req, res) => {
    const queryRunner = database_1.AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
        const idProject = parseInt(req.params.idProject);
        const { date, summary, problem, solution, nextDate, number } = req.body;
        // Insert logbook entry
        const logbook = queryRunner.manager.create(Logbook_1.Logbook, {
            id_project: idProject,
            date: new Date(date),
            summary,
            problem,
            solution,
            next_date: new Date(nextDate),
            number
        });
        await queryRunner.manager.save(logbook);
        // Update logbook count
        await queryRunner.manager
            .createQueryBuilder()
            .update(TestDataProject_1.TestDataProject)
            .set({ logbook: () => 'logbook + 1' })
            .where('id = :idProject', { idProject })
            .execute();
        await queryRunner.commitTransaction();
        res.send('complete');
    }
    catch (err) {
        await queryRunner.rollbackTransaction();
        console.error('Error adding logbook:', err);
        res.status(500).send({ error: 'Failed to add logbook' });
    }
    finally {
        await queryRunner.release();
    }
});
// POST /cancel/:idProject - Cancel project (transaction)
router.post('/cancel/:idProject', async (req, res) => {
    const queryRunner = database_1.AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
        const idProject = parseInt(req.params.idProject);
        const { projectName } = req.body;
        const stateName = 'เสนอหัวข้อโครงงาน';
        // Delete from test_data_project
        await queryRunner.manager
            .createQueryBuilder()
            .delete()
            .from(TestDataProject_1.TestDataProject)
            .where('id = :idProject', { idProject })
            .execute();
        // Delete from committee_project
        await queryRunner.manager
            .createQueryBuilder()
            .delete()
            .from(CommitteeProject_1.CommitteeProject)
            .where('project_name_eng = :projectName', { projectName })
            .andWhere('project_id = 0')
            .execute();
        // Delete from test_project
        await queryRunner.manager
            .createQueryBuilder()
            .delete()
            .from(TestProject_1.TestProject)
            .where('project_name_eng = :projectName', { projectName })
            .andWhere('id_project = 0')
            .execute();
        // Delete from notification
        await queryRunner.manager
            .createQueryBuilder()
            .delete()
            .from(Notification_1.Notification)
            .where('project_name_eng = :projectName', { projectName })
            .andWhere('state_name = :stateName', { stateName })
            .execute();
        await queryRunner.commitTransaction();
        res.send('Cancel Complete');
    }
    catch (err) {
        await queryRunner.rollbackTransaction();
        console.error('Error canceling project:', err);
        res.status(500).send({ error: 'Failed to cancel project' });
    }
    finally {
        await queryRunner.release();
    }
});
// GET /testtest/:id - Test endpoint to get project by member
router.get('/testtest/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const projects = await testProjectRepo().find({
            where: { members: id }
        });
        res.send(projects);
    }
    catch (err) {
        console.error('Error getting test project:', err);
        res.status(500).send({ error: 'Failed to get test project' });
    }
});
// GET /getprojectbyid/:idProject - Get complete project data by ID
router.get('/getprojectbyid/:idProject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idProject);
        // Get project data
        const dataProject = await testDataProjectRepo().find({
            where: { id: idProject }
        });
        if (dataProject.length === 0) {
            return res.status(404).send({ error: 'Project not found' });
        }
        // Get members
        const members = await testProjectRepo()
            .createQueryBuilder('tp')
            .innerJoin('test_students', 'ts', 'tp.members = ts.student_id')
            .where('tp.id_project = :idProject', { idProject })
            .select([
            'tp.members AS id_student',
            'ts.prefix_th',
            'ts.student_name_th',
            'ts.student_lastname_th'
        ])
            .getRawMany();
        // Get committees
        const committees = await committeeProjectRepo()
            .createQueryBuilder('cp')
            .where('cp.project_id = :idProject', { idProject })
            .select(['cp.id_teacher', 'cp.committee_name', 'cp.role'])
            .orderBy('cp.role')
            .getRawMany();
        // Get final assessment
        const finalAssess = await finalAssessRepo().find({
            where: { id_project: idProject }
        });
        res.send({
            data_project: dataProject[0],
            members,
            committees,
            final_assess: finalAssess.length > 0 ? finalAssess[0] : null
        });
    }
    catch (err) {
        console.error('Error getting project by ID:', err);
        res.status(500).send({ error: 'Failed to get project by ID' });
    }
});
// GET /test-feedBack/:idProject - Get test feedback
router.get('/test-feedBack/:idProject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idProject);
        const testFeedback = await testAssessRepo().find({
            where: { id_project: idProject },
            select: ['test_feedback']
        });
        res.send(testFeedback);
    }
    catch (err) {
        console.error('Error getting test feedback:', err);
        res.status(500).send({ error: 'Failed to get test feedback' });
    }
});
// POST /test-feedBack/:idProject - Create test feedback
router.post('/test-feedBack/:idProject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idProject);
        const testAssess = testAssessRepo().create({
            id_project: idProject
        });
        await testAssessRepo().save(testAssess);
        res.send('Complete');
    }
    catch (err) {
        console.error('Error creating test feedback:', err);
        res.status(500).send({ error: 'Failed to create test feedback' });
    }
});
// PUT /test-feedBack/:idProject - Update test feedback
router.put('/test-feedBack/:idProject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idProject);
        const { testFeedback } = req.body;
        await testAssessRepo()
            .createQueryBuilder()
            .update()
            .set({ test_feedback: testFeedback })
            .where('id_project = :idProject', { idProject })
            .execute();
        res.send('Update Complete');
    }
    catch (err) {
        console.error('Error updating test feedback:', err);
        res.status(500).send({ error: 'Failed to update test feedback' });
    }
});
// PUT /test-feedBackStatus/:idProject - Update test feedback status
router.put('/test-feedBackStatus/:idProject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idProject);
        const { status } = req.body;
        const testStatus = status === 1 ? 1 : 2;
        const result = await testDataProjectRepo()
            .createQueryBuilder()
            .update()
            .set({ test_status: testStatus })
            .where('id = :idProject', { idProject })
            .execute();
        res.send(result);
    }
    catch (err) {
        console.error('Error updating test feedback status:', err);
        res.status(500).send({ error: 'Failed to update test feedback status' });
    }
});
// PUT /backToStage/:idProject - Revert project to previous stage
router.put('/backToStage/:idProject', async (req, res) => {
    try {
        const idProject = parseInt(req.params.idProject);
        const { state } = req.body;
        const result = await testDataProjectRepo()
            .createQueryBuilder()
            .update()
            .set({ state, test_status: 0 })
            .where('id = :idProject', { idProject })
            .execute();
        res.send(result);
    }
    catch (err) {
        console.error('Error reverting to stage:', err);
        res.status(500).send({ error: 'Failed to revert to stage' });
    }
});
// POST /finalexamresult - Add final exam result
router.post('/finalexamresult', async (req, res) => {
    try {
        const { exam_value, exam_details, id_project, id_teacher } = req.body;
        const examResult = finalExamResultRepo().create({
            exam_value,
            exam_details,
            id_project,
            id_teacher,
            exam_status: 0
        });
        await finalExamResultRepo().save(examResult);
        res.send('Post Final Result Exam Complete!!');
    }
    catch (err) {
        console.error('Error adding final exam result:', err);
        res.status(500).send({ error: 'Failed to add final exam result' });
    }
});
// GET /finalexamresult/:id - Get final exam results
router.get('/finalexamresult/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const results = await finalExamResultRepo()
            .createQueryBuilder('fer')
            .innerJoin('committee_project', 'cp', 'fer.id_teacher = cp.id_teacher')
            .where('cp.project_id = :id', { id })
            .andWhere('fer.id_project = :id', { id })
            .select([
            'fer.exam_status',
            'fer.id_teacher',
            'fer.exam_value',
            'fer.exam_details',
            'cp.committee_name',
            'cp.role',
            'cp.project_name_eng',
            'cp.project_id'
        ])
            .getRawMany();
        const project = await testDataProjectRepo().findOne({
            where: { id }
        });
        res.send({
            results,
            project
        });
    }
    catch (err) {
        console.error('Error getting final exam results:', err);
        res.status(500).send({ error: 'Failed to get final exam results' });
    }
});
// GET /hello - Test endpoint for multiple queries
router.get('/hello', async (req, res) => {
    try {
        const results1 = await testDataProjectRepo().find({
            where: { id_u: 1 }
        });
        const results2 = await studentProjectRepo().find();
        const results3 = await committeeProjectRepo().find();
        res.status(201).json({
            results1,
            results2,
            results3
        });
    }
    catch (err) {
        console.error('Error in hello endpoint:', err);
        res.status(400).json({ err });
    }
});
exports.default = router;
//# sourceMappingURL=Project.js.map