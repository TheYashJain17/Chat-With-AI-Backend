import { Request, Response } from "express";
import { v4 as uuidV4 } from "uuid";
import errorResponse from "../src/utils/utilities/errorResponse";
import { Prisma, PrismaClient } from "../src/generated/prisma";
import successResponse from "../src/utils/utilities/successResponse";
import { _updateMessageCount } from "./user.controllers";

const prisma = new PrismaClient();

// export const addUserMessgesToDb = async(req: Request, res: Response):Promise<void> => {

//     try {

//         const userId = req.user?.id;

//         if(!userId){

//             errorResponse(req,res,401,"Not Authenticated");
//             return;

//         }

//        const {uploadedDocId, message, chatId}: {uploadedDocId: string, message: {role: string, message: string}, chatId: string} = req.body;

//         if(!uploadedDocId || !message || !chatId){

//             errorResponse(req,res,400,"Please Provide All Data");
//             return;

//         }

//         let chat = await prisma.chat.findUnique({

//             where: {id: +chatId}

//         })

//         if(!chat){

//             chat = await prisma.chat.create({

//                 data:{

//                     messages: [message],
//                     uploadedDocId: +uploadedDocId,
//                     userId: +userId,
//                     chatSummary: ""


//                 }

//             })

//         }else{

//             chat = await prisma.chat.update({

//                 where: {uploadedDocId: +uploadedDocId},

//                 data:{

//                     messages:{

//                         push: message,

//                     }

//                 }

//             })

//         }



//     } catch (error) {

//         console.log(error);

//         errorResponse(req,res,500,"Internal Server Error");

//     }

// }

export const addUserMessgesToDb = async (req: Request, res: Response): Promise<void> => {

    try {

        const userId = req.user?.id;

        if (!userId) {

            errorResponse(req, res, 401, "Not Authenticated");
            return;

        }

        const { uploadedDocId, chatId, messageObj }: { uploadedDocId: string, chatId?: string, messageObj: { role: string, message: string } } = req.body;

        if (!messageObj) {

            errorResponse(req, res, 400, "Please Provide Message");
            return;

        }

        if (messageObj?.role?.toLowerCase() === "user") {


            if (req.user?.messageCount! >= req?.user?.messageLimit!) {

                errorResponse(req, res, 500, "You have already reached your limit , please upgrade your plan");
                return

            }

        }

        let chat;

        if (chatId) {

            chat = await prisma.chat.findUnique({ where: { id: Number(chatId?.toString()) } });

        }


        if (!chat) {

            if(!uploadedDocId){

                errorResponse(req,res,400,"Uploaded Document Id is required To Start A New Chat");
                return;

            }

            chat = await prisma.chat.create({

                data: {

                    userId: +userId,
                    messages: [messageObj as Prisma.InputJsonValue],
                    uploadedDocId: +uploadedDocId,
                    chatSummary: "",

                }

            })

            if (messageObj?.role?.toLowerCase() === "user") {

                await _updateMessageCount(userId?.toString());
                req.user!.messageCount += 1;

            }


        } else {

            const updatedMessages = [...chat.messages, messageObj];

            chat = await prisma.chat.update({

                where: { id: +chatId! },
                data: {

                    messages: updatedMessages as Prisma.InputJsonValue[],

                }

            })

            if (messageObj?.role?.toLowerCase() === "user") {

                await _updateMessageCount(userId?.toString());
                req.user!.messageCount += 1;

            }


        }

        successResponse(req, res, 201, chat);


    } catch (error) {

        console.log(error);
        errorResponse(req, res, 500, "Internal Server Error");

    }

}

export const getAllChatInstances = async (req: Request, res: Response): Promise<void> => {

    try {

        const userId = req?.user?.id;
        console.log("The user id we are getting is", userId);

        if (!userId) {

            errorResponse(req, res, 401, "Not Authenticated");
            return;

        }

        const user = await prisma.user.findUnique({

            where: { id: +userId },
            include: { allChats: true }

        });

        if (!user) {

            errorResponse(req, res, 404, "User Doesnt Exist");
            return;

        }

        const allChatInstances = user?.allChats?.map((chat) => {

            return {

                chatInstances: chat?.messages[0],
                chatId: chat?.id

            }

        });


        successResponse(req, res, 200, allChatInstances);



    } catch (error) {

        console.log(error);
        errorResponse(req, res, 500, "Internal Server Error");

    }

}

export const getAllChatMessages = async (req: Request, res: Response): Promise<void> => {

    try {

        const { chatId } = req.query;

        if (!chatId) {

            errorResponse(req, res, 400, "Please Provide Chat Id");
            return;

        }

        const chatInstance = await prisma.chat.findFirst({

            where: { id: +chatId },

        });

        if (!chatInstance) {

            errorResponse(req, res, 404, "Couldnt Find The Chat Instance");
            return;

        }

        successResponse(req, res, 200, chatInstance);

    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error");

    }

}