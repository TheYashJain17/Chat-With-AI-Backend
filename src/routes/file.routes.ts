import { Router } from "express";
import multer from "multer";
import { handleUploadFile, storage, contentRetrieverFromUploadedFile } from "../../controllers/file.controllers";

const upload = multer({storage: storage});

const router = Router();

router.route("/uploadFile").post(upload.single("file"), handleUploadFile);
router.route("/chat").get(contentRetrieverFromUploadedFile)

export default router;