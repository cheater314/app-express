import express from "express";
import morgan from "morgan";

import router from "./routes/index.js";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.use("/", router);

app.use((err, req, res, next) => {
    res.status(err.status || 500).json({
        message: err.message,
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server started on ${PORT}`);
});