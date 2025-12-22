import { json, Request, Response } from "express";
import { PrismaClient, User, UserPlan } from "../src/generated/prisma";
import { configDotenv } from "dotenv";


import errorResponse from "../src/utils/utilities/errorResponse";
import successResponse from "../src/utils/utilities/successResponse";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import otpGenerator from "otp-generator";
import cron from "node-cron";
import { sendEmail } from "../src/utils/utilities/sendEmail";

configDotenv();
const prisma = new PrismaClient();

const _jwtToken = async (user: User): Promise<string | void> => {

    try {

        const token = jwt?.sign({id: user?.id}, process.env.JWT_SECRET_KEY as string, {

            expiresIn: "1d",

        })

        return token;

    } catch (error) {

        console.log(error);

    }

}

const _deleteOtps = async (): Promise<void> => {

    try {

        const deletedOtps = await prisma?.otp?.deleteMany({

            where: {

                OR: [

                    { used: true },
                    { expireAt: { lt: new Date() } }

                ]
            }
        });

        console.log(`${deletedOtps?.count} Otps has been deleted`);

    } catch (error) {

        console.log(error);

    }

}

export const requestOtp = async (req: Request, res: Response): Promise<void> => {

    try {

        const { emailAddress }: { emailAddress: string } = req?.body;

        if (!emailAddress) {

            errorResponse(req, res, 400, "Please Provide Email Address");

            return;

        }

        console.log("The email we are getting in request otp is", emailAddress);

        const generatedOtp = otpGenerator.generate(6, { digits: true, lowerCaseAlphabets: false, specialChars: false, upperCaseAlphabets: false });
        console.log("The generated Otp is ", generatedOtp);

        const otpHash = await bcrypt?.hash(generatedOtp, 12);

        if (!otpHash) {

            errorResponse(req, res, 404, "Failed To Generate The OTP , Please Try Again");
            return;

        }

        const isMailSent = await sendEmail(emailAddress, generatedOtp);

        if (isMailSent) {

            const createdOtp = await prisma?.otp?.create({

                data: {

                    emailAddress: emailAddress,
                    otpHash: otpHash,
                    expireAt: new Date((Date.now() + (10 * 60 * 1000))),

                }

            });

            if (!createdOtp) {

                errorResponse(req, res, 404, "Failed To Send OTP, Please Try Again");
                return;

            }

            successResponse(req, res, 201, { otp: generatedOtp, sent: true });


        } else {

            errorResponse(req, res, 400, "Failed To Send Verification Code");
            return;

        }




    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error")

    }

}

export const verifyOtp = async (req: Request, res: Response): Promise<void> => {

    try {

        const { otp, emailAddress }: { otp: string, emailAddress: string } = req?.body;

        if (!otp || !emailAddress) {

            errorResponse(req, res, 400, "Please Provide OTP And Email Address");
            return;

        }

        const requestedOtp = await prisma?.otp?.findFirst({

            where: {

                emailAddress: emailAddress,
                used: false,
                expireAt: { gt: new Date() }

            },
            orderBy: {

                createdAt: "desc",

            }

        },

        );
        
        console.log("The requested OTP we are getting is", requestedOtp);

        if (!requestedOtp) {

            errorResponse(req, res, 400, "Invalid Or Expired OTP");
            return;

        }

        const isOtpCorrect: boolean = await bcrypt.compare(otp, requestedOtp?.otpHash);

        if (!isOtpCorrect) {

            errorResponse(req, res, 400, "Please Enter Correct OTP");
            return;

        };

        await prisma?.otp?.update({

            where: { id: requestedOtp?.id },
            data: {

                used: true,

            }

        })

        successResponse(req, res, 200, { isOtpCorrect: isOtpCorrect })



    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error");

    }

}

export const healthRoute = async (req: Request, res: Response): Promise<void> => {

    try {

        successResponse(req, res, 200, "Working Successfully")

    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error");

    }

}

export const registerUser = async (req: Request, res: Response): Promise<void> => {

    try {

        const { emailAddress, userName, password }: { emailAddress: string, userName: string, password: string } = req?.body;

        if (!emailAddress || !userName || !password) {

            errorResponse(req, res, 400, "Please Provide All Data");

            return;

        }

        const hashedPassword = await bcrypt?.hash(password, 12);

        const user = await prisma?.user?.create({

            data: {

                emailAddress: emailAddress?.trim()?.toLowerCase(),
                userName: userName,
                password: hashedPassword,

            },
            select: {

                emailAddress: true,
                userName: true,
                messageLimit: true,
                messageCount: true,
                uploadFileLimit: true,
                uploadFileCount: true,
                createdAt: true,


            }

        })

        if (!user) {

            errorResponse(req, res, 404, "Failed To Register The User");

        }


        const token = await _jwtToken(user as unknown as User);

        console.log("The registration token is", token);

        successResponse(req, res, 201, user);



    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error");

    }

}

export const checkIfRegisteredUser = async(req: Request, res: Response): Promise<void> => {

    try {
        
        const {emailAddress} = req.params;

        console.log("The email address i am getting in the backend is", emailAddress)

        if(!emailAddress){

            errorResponse(req,res,400,"Please Provide Email Address");
            return;

        }

        const user = await prisma.user.findUnique({

            where: {

                emailAddress: emailAddress?.trim()?.toLowerCase(),

            }

        })

        console.log("The user i am getting is", !!user)

        console.log("Is it reaching here in this line 314")


            successResponse(req,res,200,{isEmailRegistered:!!user});
            // return;

        
        // if(user?.emailAddress !== emailAddress){
            
        //     console.log("Is it reaching here in this line 318")

        //     errorResponse(req,res,404,"This Email Is Not Registered");
        //     return;

        // }


    } catch (error) {

        console.log(error);
        errorResponse(req,res,500,"Internal Server Error");
        
    }

}

export const resetUserPassword = async(req:Request, res: Response): Promise<void> => {

    try {

        const {emailAddress, newPassword} = req.body;

        if(!emailAddress || !newPassword){

            errorResponse(req,res,400,"Please Provide All Details");
            return;

        }

        const user = await prisma.user.findUnique({

            where:{

                emailAddress: emailAddress,

            }

        })


        if(!user){

            errorResponse(req,res,404,"User Doesnt exist");
            return;

        }

        const hashedPassword = await bcrypt?.hash(newPassword, 12)

        const updateUserPassword = await prisma.user.update({

            where: {

                emailAddress: emailAddress,

            },
            data: {
                password: hashedPassword
            },
            select: {

                userName: true,
                createdAt: true,
                emailAddress: true,
                role: true,

            }

        })

        if(!updateUserPassword){

            errorResponse(req,res,400,"Failed To Update User Password");
            return;

        }

        successResponse(req,res,200,updateUserPassword);
        
    } catch (error) {

        console.log(error);

        errorResponse(req,res,500,"Internal Server Error");
        
    }

}

export const loginUser = async (req: Request, res: Response): Promise<void> => {

    try {

        const { emailAddress, password }: { emailAddress: string, password: string } = req?.body;

        if (!emailAddress || !password) {

            errorResponse(req, res, 400, "Please Provide All Credentials");
            return;

        }

        const existingUser = await prisma?.user?.findUnique({

            where: {

                emailAddress: emailAddress?.trim()?.toLowerCase(),

            }

        })

        if (!existingUser) {

            errorResponse(req, res, 404, "User Doesnt Exist");
            return;

        }

        const userPassword = existingUser?.password;

        const isPasswordSame = await bcrypt.compare(password, userPassword);

        if (!isPasswordSame) {

            errorResponse(req, res, 401, "Incorrect Email Or Password");
            return;

        }

        const loginToken = await _jwtToken(existingUser);

        console.log("the login token we are getting is", loginToken)

        res.cookie("jwt", loginToken, {httpOnly: true, secure: false, maxAge: 24 * 60 * 60 * 1000,path: "/"})

        successResponse(req, res, 200, { isLoggedIn: true, loginToken });



    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error");

    }

}

export const updateUserPlan = async (req: Request, res: Response): Promise<void> => {

    try {

        const { emailAddress, plan }: { emailAddress: string, plan: UserPlan } = req.body;

        if (!emailAddress || !plan) {

            errorResponse(req, res, 400, "Please Provide Email Address And Plan");
            return;

        }

        const user = await prisma?.user?.findUnique({

            where: {

                emailAddress: emailAddress,

            }

        })

        if (!user) {

            errorResponse(req, res, 404, "User Doesnt Exist");
            return;

        }

        let userUploadFileLimit = 2;
        let userMessageLimit = 5;

        if (plan === UserPlan.PRO) {

            userUploadFileLimit = 20
            userMessageLimit = 90

        } else if (plan === UserPlan.ENTERPRISE) {

            userUploadFileLimit = 50
            userMessageLimit = 200

        }

        await prisma?.user?.update({

            where: {

                emailAddress: emailAddress,

            },
            data: {

                plan,
                uploadFileLimit: userUploadFileLimit,
                messageLimit: userMessageLimit

            }

        })

        successResponse(req, res, 200, "User Plan Updated Successfully");

    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, "Internal Server Error");

    }

}

export const getUploadedDocumentId = async(req: Request, res: Response): Promise<void> => {

    try {
        
        const {eventId} = req.query;

        if(!eventId){

            errorResponse(req,res,400,"Please Provide Event Id");
            return;

        }

        const uploadedDocumentId = await prisma.uploadedDocResult.findFirst({

            where: {eventId: eventId as string}

        })

        if(!uploadedDocumentId){

            errorResponse(req,res,404,"There is no document id with this event id");
            return;

        }

        successResponse(req,res,200,{documentId: uploadedDocumentId?.uploadedDocumentId})

    } catch (error) {

        console.log(error);

        errorResponse(req,res,500,"Internal Server Error");
        
    }

}

export const _updateUploadFileCountAndFilePath = async(userId: string, filePath: string): Promise<number | void> => {

    try {
        

        if(!userId || !filePath){

            throw new Error("Please Provide User Id And File Path");

        }

        const [uploadedDoc] = await prisma.$transaction([
        prisma.uploadedDoc.create({

            data: {

                relatedFile: filePath,
                userId: +userId

            }

        }),

        prisma.user.update({

            where: {

                id: Number(userId),

            },
            data: {

                uploadFileCount: {

                    increment: 1

                }

            }

        })
    
    ])

        if(!uploadedDoc){

            throw new Error("Failed To Add The Doc To User Profile");

        }

        return uploadedDoc?.id;


    } catch (error) {

        console.log(error);

        throw new Error(JSON.stringify(error));
        
    }

}

export const _updateMessageCount = async(userId: string): Promise<number> => {

    try {
        
        if(!userId){

            throw new Error("please provide user id");

        }

        const updatedUser = await prisma.user.update({

            where: {id: +userId},
            data:{

                messageCount:{

                    increment: 1

                }

            }

        })

        return updatedUser?.messageCount;


    } catch (error) {

        console.log(error);

        throw error;
        
    }

}


export const _addDocumentIdInRespectOfEventId = async(userId: number , uploadedDocumentId: number , eventId: string): Promise<void> => {

    try {
        
        if(!userId || !uploadedDocumentId || !eventId){

            throw new Error("Please Provide User Id , Uploaded Document Id And Event Id");
            
        }

        console.log("The data i am getting from _addDocumentIdInRespectOfEventId is", userId, uploadedDocumentId, eventId);

        await prisma.uploadedDocResult.create({

            data: {

                eventId,
                userId,
                uploadedDocumentId

            }

        })

    } catch (error) {

        console.log(error);

        throw error;
        
    }

}


cron?.schedule("0 0 * * *", async () => {

    await _deleteOtps();

    console.log('Cron Job Done Successfully');

});

