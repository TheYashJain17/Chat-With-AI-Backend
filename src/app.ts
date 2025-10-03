import express from "express";
import morgan from "morgan";
import cors from "cors";
import userRouter from "./routes/user.routes";
import fileRouter from "./routes/file.routes";
import chatRouter from "./routes/chat.routes";
import {serve} from "inngest/express";
import { onFileUpload } from "./utils/inngest/inngestEvents/uploadToSupabase.event";
import getInngestClient from "./utils/inngest/inngestClient/innngest.client";
import { chunkAndUploadPdfData} from "./utils/inngest/inngestEvents/chunkAndUploadPdfData.event";
import { chunkAndUploadImageData } from "./utils/inngest/inngestEvents/chunkAndUploadImageData.event";
import { fetchChunkedDataAndSummarize } from "./utils/inngest/inngestEvents/fetchChunkedDataAndSummarize.event";


const app = express();

app.use(cors());
app?.use(express?.json({limit: "5mb"}));
app?.use(express?.urlencoded({extended: true, limit: "5mb"}));

app?.use(morgan("dev"));

app?.use("/api/v1/rag", userRouter);
app?.use("/api/v1/rag", fileRouter);
app?.use("/api/v1/rag", chatRouter);

app?.use("/api/inngest", serve({

    client: getInngestClient,
    functions: [onFileUpload,chunkAndUploadPdfData,chunkAndUploadImageData,fetchChunkedDataAndSummarize]

}));

export default app;