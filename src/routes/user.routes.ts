import { Router } from "express";
import { healthRoute, loginUser, registerUser, requestOtp, updateUserPlan, verifyOtp } from "../../controllers/user.controllers";
import { authMiddleware } from "../middleware/middleware";

const router = Router();


router?.route("/user").get(healthRoute)
router?.route("/user/signup").post(registerUser)
router?.route("/user/login").post(loginUser)
router?.route("/user/request/otp").post(requestOtp)
router?.route("/user/verify/otp").post(verifyOtp)

router?.route("/user/updateplan").post(authMiddleware, updateUserPlan);


export default router;