import { Router } from "express";
import multer from "multer";
import { handleUploadFile, storage, contentRetrieverFromUploadedFile, getSummaryOfUploadedFile } from "../../controllers/file.controllers";

const upload = multer({storage: storage});

const router = Router();

router.route("/uploadFile").post(upload.single("file"), handleUploadFile);
router.route("/chat").get(contentRetrieverFromUploadedFile)
router.route("/summary").get(getSummaryOfUploadedFile)

export default router;