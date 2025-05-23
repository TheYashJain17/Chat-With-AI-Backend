import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import errorResponse from "../utils/utilities/errorResponse";

declare global{

    namespace Express{

        interface Request{

            user?: string | jwt.JwtPayload,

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

        jwt?.verify(token, process.env.JWT_SECRET_KEY!, (err, decoded) => {

            if(err){

                errorResponse(req, res, 403, "Invalid Or Expired Token");
                return;

            }

            req.user = decoded;

            next();

        })
        
    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error");
        
    }

}