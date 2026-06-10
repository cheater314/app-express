import HttpErrors from "http-errors";
import _ from "lodash";

import {
    Students,
    Courses,
    Enrollments,
} from "../models/index.js";

export default {
    async create(req, res, next) {
        try {
            const student = await Students.create(req.body);

            res.json(student);
        } catch (e) {
            next(e);
        }
    },

    async list(req, res, next) {
        try {
            const page = Number(_.get(req, "query.page", 1));
            const limit = Number(_.get(req, "query.limit", 10));

            const offset = (page - 1) * limit;

            const { rows, count } = await Students.findAndCountAll({
                limit,
                offset,
            });

            res.json({
                result: rows,
                count,
                page,
                offset,
            });
        } catch (e) {
            next(e);
        }
    },

    async getById(req, res, next) {
        try {
            const student = await Students.findByPk(req.params.id, {
                include: {
                    model: Courses,
                    as: "courses",
                    through: {
                        attributes: ["grade", "semester"],
                    },
                },
            });

            if (!student) {
                throw new HttpErrors(404, "Student not found");
            }

            res.json(student);
        } catch (e) {
            next(e);
        }
    },

    async enroll(req, res, next) {
        try {
            const { id } = req.params;
            const { courseId, semester } = req.body;

            const student = await Students.findByPk(id);

            if (!student) {
                throw new HttpErrors(404, "Student not found");
            }

            const course = await Courses.findByPk(courseId);

            if (!course) {
                throw new HttpErrors(404, "Course not found");
            }

            const existing = await student.getCourses({
                where: {
                    id: courseId,
                },
            });

            if (!_.isEmpty(existing)) {
                throw new HttpErrors(422, {
                    errors: {
                        courseId: "Student already enrolled",
                    },
                });
            }

            await student.addCourse(course, {
                through: {
                    semester,
                    grade: null,
                },
            });

            const updated = await Students.findByPk(id, {
                include: {
                    model: Courses,
                    as: "courses",
                    through: {
                        attributes: ["grade", "semester"],
                    },
                },
            });

            res.json(updated);
        } catch (e) {
            next(e);
        }
    },

    async grade(req, res, next) {
        try {
            const { id, courseId } = req.params;
            const { grade } = req.body;

            const enrollment = await Enrollments.findOne({
                where: {
                    studentId: id,
                    courseId,
                },
            });

            if (!enrollment) {
                throw new HttpErrors(404, "Enrollment not found");
            }

            await enrollment.update({
                grade,
            });

            res.json(enrollment);
        } catch (e) {
            next(e);
        }
    },

    async unenroll(req, res, next) {
        try {
            const { id, courseId } = req.params;

            const student = await Students.findByPk(id);

            if (!student) {
                throw new HttpErrors(404, "Student not found");
            }

            const course = await Courses.findByPk(courseId);

            if (!course) {
                throw new HttpErrors(404, "Course not found");
            }

            await student.removeCourse(course);

            res.json({
                message: "Ուսանողը հանված է դասընթացից",
            });
        } catch (e) {
            next(e);
        }
    },
};