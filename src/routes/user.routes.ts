import { Router } from "express";
import { healthRoute, registerUser } from "../../controllers/user.controllers";

const router = Router();


router?.route("/user").get(healthRoute).post(registerUser)


export default router;