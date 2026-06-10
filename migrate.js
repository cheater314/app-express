import sequelize from "./clients/db.sequelize.js";

import {
    Students,
    Courses,
    Enrollments,
} from "./models/index.js";

async function migrate() {
    try {
        await sequelize.authenticate();

        const models = [
            Students,
            Courses,
            Enrollments,
        ];

        for (const model of models) {
            await model.sync({ alter: true });
        }

        console.log("Migration completed");
        process.exit();
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

migrate();