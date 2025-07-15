import { Router } from "express";
import multer from "multer";
import { handleUploadFile, storage } from "../../controllers/file.controllers";

const upload = multer({storage: storage});

const router = Router();

router.route("/uploadFile").post(upload.single("file"), handleUploadFile);

export default router;