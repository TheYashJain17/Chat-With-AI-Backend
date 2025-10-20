import { Router } from "express";
import { addUserMessgesToDb, getAllChatInstances, getAllChatMessages } from "../../controllers/chat.controllers";
import { authMiddleware } from "../middleware/middleware";

const router = Router();

router.route("/chat/sendMessageToDb").post(authMiddleware, addUserMessgesToDb);
router.route("/chat/getAllChats").get(authMiddleware, getAllChatInstances);
router.route("/chat/getAllMessages").get(authMiddleware , getAllChatMessages);


export default router;