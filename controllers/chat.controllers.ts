import { Request, Response } from "express";
import {v4 as uuidV4} from "uuid";
import errorResponse from "../src/utils/utilities/errorResponse";
import { PrismaClient } from "../src/generated/prisma";
import successResponse from "../src/utils/utilities/successResponse";

const prisma = new PrismaClient();

export const addUserMessgesToDb = async(req: Request, res: Response):Promise<void> => {

    try {


    } catch (error) {

        console.log(error);

        errorResponse(req,res,500,"Internal Server Error");
        
    }

}

export const getAllChatInstances = async(req: Request, res: Response): Promise<void> => {

    try {
        
        const userId = req?.user?.id;

        if(!userId){

            errorResponse(req,res,401,"Not Authenticated");
            return;

        }

        const user = await prisma.user.findUnique({

            where: {id: +userId},
            include: {allChats: true}

        });

        if(!user){

            errorResponse(req,res,404,"User Doesnt Exist");
            return;

        }

        successResponse(req,res,200,user?.allChats);



    } catch (error) {

        console.log(error);
        errorResponse(req,res,500, "Internal Server Error");
        
    }

}