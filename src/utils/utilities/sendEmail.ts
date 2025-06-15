import nodemailer from "nodemailer";

import { configDotenv } from "dotenv";

configDotenv();

export const sendEmail = async (to: string, otp: string): Promise<boolean | void> => {

    const {EMAIL_ID, EMAIL_PASSWORD} = process.env;

    console.log("The email id we are getting is", EMAIL_ID);
    console.log("The password we are getting is", EMAIL_PASSWORD);

    try {

        const transporter = nodemailer?.createTransport({

            service: "Gmail",
            port: 465,
            secure: true, 
            auth: {

                user: EMAIL_ID,
                pass: EMAIL_PASSWORD

            }

        })

        const mailOptions = {

            from: "yashjain07.yj@gmail.com",
            to: to,
            subject: "Your OTP For Verification",
            text: `This is Your Verification OTP And Will Expire In 10 Mins\n ${otp}`,

        }

        // transporter?.sendMail(mailOptions , function(error){

        //     if(error){

        //         console.log(error);

        //     }else{

        //         console.log("Email Sent Successfully");

        //     }

        // })

        const mailSent = await transporter?.sendMail(mailOptions);

        if(mailSent?.rejected?.length === 0){

            return true;

        }else{

            return false;

        }

    } catch (error) {

        console.log(error);

    }

}

