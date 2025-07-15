import express from "express";
import morgan from "morgan";
import cors from "cors";
import userRouter from "./routes/user.routes";
import fileRouter from "./routes/file.routes";


const app = express();

app.use(cors());
app?.use(express?.json());
app?.use(express?.urlencoded({extended: true}));

app?.use(morgan("dev"));

app?.use("/api/v1/rag", userRouter);
app?.use("/api/v1/rag", fileRouter);

export default app;