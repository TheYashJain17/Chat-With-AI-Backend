import {Request, Response} from "express";

import { PrismaClient } from "../src/generated/prisma";

import errorResponse from "../src/utils/errorResponse";

import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const registerUser = async(req: Request, res: Response): Promise<void> => {

    try {

        const {email, userName, password} = req?.body;

        if(!email || !userName || !password){

            errorResponse(req, res, 400, "Please Provide All Data");

            return;

        }

        const hashedPassword = await bcrypt?.hash(password, 12);

        const user = await prisma?.user?.create({

            data: {

                emailAddress: email,
                userName: userName,
                password: hashedPassword,
                uploadCount: 0,
                
            }

        })
        
    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error");
        
    }

}