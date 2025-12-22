import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

import errorResponse from "../utils/utilities/errorResponse";
import { PrismaClient, User } from "../generated/prisma";

declare global{

    namespace Express{

        interface Request{

            // user?:{

            //     id?: string | jwt.JwtPayload,

            // } 

            user?: User

        }

    }

}

export const authMiddleware = async(req: Request, res: Response, next: NextFunction): Promise<void> => {

    try {

        const authHeaders = req?.headers["authorization"];

        const token = authHeaders && authHeaders?.split(" ")[1];

        if(!token || token == null){

            errorResponse(req ,res, 401, "Unauthorized");
            return;

        }

        // console.log("The token i am getitng is ", token);

        // console.log("The jwt secret i am getting is ", process.env.JWT_SECRET_KEY!)

        jwt?.verify(token, process.env.JWT_SECRET_KEY!, async(err, decoded) => {

            if(err){

                console.log("The error we are getting in the middleware is", err)

                errorResponse(req, res, 403, "Invalid Or Expired Token");
                return;

            }

            const {id} = decoded as JwtPayload;

            // req.user = decoded;

            if(!id){

                errorResponse(req,res,403,"Invalid User");
                return;

            }

            const prisma = new PrismaClient();

            const user = await prisma.user.findUnique({where: {id}});

            if(!user){

                errorResponse(req,res,404,"Invalid User");
                return;

            }

            req.user = user;

            next();

        })
        
    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error");
        
    }

}