import { Request, Response } from "express";

import multer from "multer";
import errorResponse from "../src/utils/utilities/errorResponse";
import successResponse from "../src/utils/utilities/successResponse";

export const storage = multer.diskStorage({

    destination: function(req, file, cb){

        cb(null, "uploads/")

    },
    filename: function(req, file, cb){

        cb(null, file.originalname);

    }

})

export const handleUploadFile = async(req: Request, res: Response): Promise<void> =>{

    try {
        
        const file = req.file;

        console.log("The file we are getting is", file)

        if(!file){

            errorResponse(req,res,400,"Please Provide File");
            return;

        }

        successResponse(req,res,200,"File Uploaded Successfully");


    } catch (error) {

        console.log(error);
        
    }

} 