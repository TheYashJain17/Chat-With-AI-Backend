import { Router } from "express";
import multer from "multer";
import { handleUploadFile, storage, contentRetrieverFromUploadedFile, getSummaryOfUploadedFile, getYoutubeVideoScript } from "../../controllers/file.controllers";
import { authMiddleware } from "../middleware/middleware";

const upload = multer({storage: storage});

const router = Router();

// router.route("/uploadFile").post(upload.single("file"), handleUploadFile);
// router.route("/chat").get(contentRetrieverFromUploadedFile)
// router.route("/summary").get(getSummaryOfUploadedFile)
router.route("/uploadFile").post(authMiddleware, upload.single("file"), handleUploadFile);
router.route("/chat").get(authMiddleware, contentRetrieverFromUploadedFile)
router.route("/summary").get(authMiddleware, getSummaryOfUploadedFile)
router.route("/youtube").get(getYoutubeVideoScript)

export default router;