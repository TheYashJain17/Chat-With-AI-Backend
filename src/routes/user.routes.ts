import { Router } from "express";
import { checkIfRegisteredUser, getUploadedDocumentId, healthRoute, loginUser, registerUser, requestOtp, resetUserPassword, updateUserPlan, verifyOtp } from "../../controllers/user.controllers";
import { authMiddleware } from "../middleware/middleware";

const router = Router();


router?.route("/user").get(healthRoute)
router?.route("/user/signup").post(registerUser)
router?.route("/user/login").post(loginUser)
router?.route("/user/request/otp").post(requestOtp)
router?.route("/user/verify/otp").post(verifyOtp)
router?.route("/user/verifyRegisteredUser/:emailAddress").get(checkIfRegisteredUser);
router?.route("/user/resetPassword").post(resetUserPassword)
router.route("/user/uploadedDocumentId").get(getUploadedDocumentId)

router?.route("/user/updateplan").post(authMiddleware, updateUserPlan);


export default router;