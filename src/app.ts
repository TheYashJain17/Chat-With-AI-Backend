import express from "express";
import morgan from "morgan";
import userRouter from "./routes/user.routes";


const app = express();

app?.use(express?.json());
app?.use(express?.urlencoded({extended: true}));

app?.use(morgan("dev"));

app?.use("/api/v1/rag", userRouter);

export default app;