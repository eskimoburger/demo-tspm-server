"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const TestDataProject_1 = require("../entities/TestDataProject");
const CommitteeProject_1 = require("../entities/CommitteeProject");
const FinalAssess_1 = require("../entities/FinalAssess");
const CourseNotification_1 = require("../entities/CourseNotification");
const Logbook_1 = require("../entities/Logbook");
const TestProjectFile_1 = require("../entities/TestProjectFile");
const router = (0, express_1.Router)();
// Get all projects
router.get('/all-project', async (req, res) => {
    try {
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        const results = await projectRepo.find();
        res.send({
            status: true,
            message: 'Get All data complete',
            results: results
        });
    }
    catch (error) {
        console.error('Get all projects error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get project details by ID
router.get('/get-project/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        // Get project data
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        const project = await projectRepo.findOne({
            where: { id: parseInt(idProject) }
        });
        // Get members with formatted names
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
        // Get committees
        const committeeRepo = database_1.AppDataSource.getRepository(CommitteeProject_1.CommitteeProject);
        const committees = await committeeRepo
            .createQueryBuilder('committee_project')
            .select(['id_teacher', 'committee_name', 'role', 'status'])
            .where('project_id = :idProject', { idProject })
            .orderBy('role', 'ASC')
            .getRawMany();
        if (committees.length > 0) {
            const checkIsOne = (number) => number === 1;
            const statuses = committees.map((c) => c.status);
            const check = statuses.every(checkIsOne);
            res.send({
                status: true,
                results: {
                    project: project,
                    members: members,
                    committees: committees,
                    status: check
                }
            });
        }
        else {
            res.send({
                status: true,
                results: {
                    project: project,
                    members: members,
                    committees: committees
                }
            });
        }
    }
    catch (error) {
        console.error('Get project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Update project ID
router.put('/update-project/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { projectId } = req.body;
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        await projectRepo.update({ id: parseInt(idProject) }, { project_id: projectId });
        res.send({ status: true, message: 'Update Project_ID complete' });
    }
    catch (error) {
        console.error('Update project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get project assessment data
router.get('/project-asses/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        const project = await projectRepo
            .createQueryBuilder('test_data_project')
            .select(['id', 'project_name_eng', 'project_name_th', 'project_id'])
            .where('id = :idProject', { idProject })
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
        const committees = await database_1.AppDataSource
            .createQueryBuilder()
            .select(['id_teacher', 'committee_name', 'role', 'status'])
            .from('committee_project', 'committee_project')
            .where('project_id = :idProject', { idProject })
            .orderBy('role', 'ASC')
            .getRawMany();
        res.status(200).json({
            status: true,
            data_project: {
                project: project,
                members: members,
                committees: committees
            }
        });
    }
    catch (error) {
        console.error('Get project assess error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Add project assessment
router.post('/project-asses/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { final, finalStatus, idNotification } = req.body;
        const finalAssessRepo = database_1.AppDataSource.getRepository(FinalAssess_1.FinalAssess);
        const courseNotificationRepo = database_1.AppDataSource.getRepository(CourseNotification_1.CourseNotification);
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        if (finalStatus === 1) {
            // Add assessment without details
            const assessment = finalAssessRepo.create({
                id_project: parseInt(idProject),
                final1: final.final1,
                final2: final.final2,
                final3: final.final3,
                final4: final.final4
            });
            await finalAssessRepo.save(assessment);
            // Delete notification
            await courseNotificationRepo.delete({ id_noti: idNotification });
            // Update project status
            await projectRepo.update({ id: parseInt(idProject) }, { final_asses: finalStatus });
            res.send('hello');
        }
        else if (finalStatus === 2) {
            // Add assessment with details
            const assessment = finalAssessRepo.create({
                id_project: parseInt(idProject),
                final1: final.final1,
                final2: final.final2,
                final3: final.final3,
                final4: final.final4,
                final_details: final.finalDetails
            });
            await finalAssessRepo.save(assessment);
            // Delete notification
            await courseNotificationRepo.delete({ id_noti: idNotification });
            // Update project status and increment count
            await projectRepo.update({ id: parseInt(idProject) }, { final_asses: finalStatus });
            await database_1.AppDataSource.query('UPDATE test_data_project SET final_count = final_count + 1 WHERE id = ?', [idProject]);
            res.send('hello2');
        }
    }
    catch (error) {
        console.error('Add project assess error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Update project assessment
router.put('/project-asses/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { final, finalStatus } = req.body;
        const finalAssessRepo = database_1.AppDataSource.getRepository(FinalAssess_1.FinalAssess);
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        await finalAssessRepo.update({ id_project: parseInt(idProject) }, {
            final1: final.final1,
            final2: final.final2,
            final3: final.final3,
            final4: final.final4
        });
        await projectRepo.update({ id: parseInt(idProject) }, { final_asses: finalStatus });
        res.send('UPDATE COMPLETE');
    }
    catch (error) {
        console.error('Update project assess error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get student history
router.get('/get-history/:idStudent', async (req, res) => {
    try {
        const { idStudent } = req.params;
        const query = `
      SELECT id_project, CONCAT(test_students.prefix_th, ' ', test_students.student_name_th, ' ', test_students.student_lastname_th) AS name, id_member
      FROM test_history_members
      INNER JOIN test_students ON test_history_members.id_member = test_students.student_id
      WHERE id_member = ?
    `;
        const historyResults = await database_1.AppDataSource.query(query, [idStudent]);
        if (historyResults.length === 0) {
            res.status(404).send('No data');
            return;
        }
        const projectIds = historyResults.map((r) => r.id_project);
        const projectData = await database_1.AppDataSource.query('SELECT * FROM test_history_project_data WHERE id IN (?) ORDER BY id DESC', [projectIds]);
        const members = await database_1.AppDataSource.query(`SELECT id_project, CONCAT(test_students.prefix_th, ' ', test_students.student_name_th, ' ', test_students.student_lastname_th) AS name, id_member
       FROM test_history_members
       INNER JOIN test_students ON test_history_members.id_member = test_students.student_id
       WHERE id_project IN (?)`, [projectIds]);
        const committees = await database_1.AppDataSource.query(`SELECT * FROM test_history_committees
       INNER JOIN teachers ON test_history_committees.id_committee = teachers.id
       WHERE id_project IN (?)`, [projectIds]);
        res.send({
            user: historyResults[0],
            projectData: projectData,
            members: members,
            committees: committees
        });
    }
    catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get final file URL
router.get('/get-final-file/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const fileRepo = database_1.AppDataSource.getRepository(TestProjectFile_1.TestProjectFile);
        const result = await fileRepo.findOne({
            where: { id_project: parseInt(idProject) }
        });
        if (!result) {
            res.status(404).send('No data');
            return;
        }
        const fullUrl = `${req.protocol}s://${req.get('host')}/${result.final_file}`;
        res.send(fullUrl);
    }
    catch (error) {
        console.error('Get final file error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Edit assessment with time tracking
router.post('/edit-asses/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const { final, finalStatus, idNotification, time } = req.body;
        const finalAssessRepo = database_1.AppDataSource.getRepository(FinalAssess_1.FinalAssess);
        const courseNotificationRepo = database_1.AppDataSource.getRepository(CourseNotification_1.CourseNotification);
        const projectRepo = database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
        if (finalStatus === 1) {
            const assessment = finalAssessRepo.create({
                id_project: parseInt(idProject),
                final1: final.final1,
                final2: final.final2,
                final3: final.final3,
                final4: final.final4,
                times: time
            });
            await finalAssessRepo.save(assessment);
            await courseNotificationRepo.delete({ id_noti: idNotification });
            await projectRepo.update({ id: parseInt(idProject) }, { final_asses: finalStatus });
            res.send('hello');
        }
        else if (finalStatus === 2) {
            const assessment = finalAssessRepo.create({
                id_project: parseInt(idProject),
                final1: final.final1,
                final2: final.final2,
                final3: final.final3,
                final4: final.final4,
                final_details: final.finalDetails,
                times: time
            });
            await finalAssessRepo.save(assessment);
            await courseNotificationRepo.delete({ id_noti: idNotification });
            await projectRepo.update({ id: parseInt(idProject) }, { final_asses: finalStatus });
            await database_1.AppDataSource.query('UPDATE test_data_project SET final_count = final_count + 1 WHERE id = ?', [idProject]);
            res.send('hello2');
        }
    }
    catch (error) {
        console.error('Edit assess error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get assessment by time
router.get('/get-asses/:idProject/:time', async (req, res) => {
    try {
        const { idProject, time } = req.params;
        const finalAssessRepo = database_1.AppDataSource.getRepository(FinalAssess_1.FinalAssess);
        const results = await finalAssessRepo.find({
            where: {
                id_project: parseInt(idProject),
                times: parseInt(time)
            }
        });
        res.send(results);
    }
    catch (error) {
        console.error('Get assess error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get logbook for project
router.get('/get-logbook/:idProject', async (req, res) => {
    try {
        const { idProject } = req.params;
        const logbookRepo = database_1.AppDataSource.getRepository(Logbook_1.Logbook);
        const results = await logbookRepo.find({
            where: { id_project: parseInt(idProject) }
        });
        res.send(results);
    }
    catch (error) {
        console.error('Get logbook error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Get project count
router.get('/get-length-project', async (req, res) => {
    try {
        const result = await database_1.AppDataSource
            .getRepository(TestDataProject_1.TestDataProject)
            .createQueryBuilder('test_data_project')
            .select('COUNT(id) as all_project')
            .getRawOne();
        res.send(result);
    }
    catch (error) {
        console.error('Get project length error:', error);
        res.status(500).send(error);
    }
});
exports.default = router;
//# sourceMappingURL=finalCourseTeacher.js.map