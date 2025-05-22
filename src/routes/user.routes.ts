import { Router } from "express";
import { healthRoute, registerUser, requestOtp, verifyOtp } from "../../controllers/user.controllers";

const router = Router();


router?.route("/user").get(healthRoute).post(registerUser)
router?.route("/user/request/otp").post(requestOtp)
router?.route("/user/verify/otp").post(verifyOtp)


export default router;