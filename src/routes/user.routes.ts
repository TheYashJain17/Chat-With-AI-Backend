import { Router } from "express";
import { healthRoute, loginUser, registerUser, requestOtp, verifyOtp } from "../../controllers/user.controllers";

const router = Router();


router?.route("/user").get(healthRoute)
router?.route("/user/signup").post(registerUser)
router?.route("/user/login").post(loginUser)
router?.route("/user/request/otp").post(requestOtp)
router?.route("/user/verify/otp").post(verifyOtp)


export default router;