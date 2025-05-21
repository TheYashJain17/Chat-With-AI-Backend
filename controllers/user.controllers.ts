import {Request, Response} from "express";
import { PrismaClient, User } from "../src/generated/prisma";
import { configDotenv } from "dotenv";

import errorResponse from "../src/utils/errorResponse";
import successResponse from "../src/utils/successResponse";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


configDotenv();
const prisma = new PrismaClient();

const _jwtToken = async(user: User): Promise<string | void> => {

    try {

        const token = jwt?.sign(user, process.env.JWT_SECRET_KEY as string, {

            expiresIn: "1d"

        })

        return token;
        
    } catch (error) {

        console.log(error);
        
    }

}


export const healthRoute = async(req: Request, res: Response): Promise<void> => {

    try {
        
        successResponse(req, res, 200, "Working Successfully" )

    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error");
        
    }

}

export const registerUser = async(req: Request, res: Response): Promise<void> => {

    try {

        const {email, userName, password} = req?.body;

        if(!email || !userName || !password){

            errorResponse(req, res, 400, "Please Provide All Data");

            return;

        }

        const hashedPassword = await bcrypt?.hash(password, 12);

        const user: User = await prisma?.user?.create({

            data: {

                emailAddress: email,
                userName: userName,
                password: hashedPassword,
                uploadCount: 0,
                uploadLimit: 5,
                
            }

        })

        if(!user){

            errorResponse(req, res, 404, "Failed To Register The User");

        }


        const token = await _jwtToken(user);

        console.log("The registration token is", token);

        successResponse(req, res, 201, user);


        
    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error");
        
    }

}


