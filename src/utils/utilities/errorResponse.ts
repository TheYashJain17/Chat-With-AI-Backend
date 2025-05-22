import { Request, Response } from "express"

const errorResponse = async(req: Request, res: Response, statusCode: number, message: string): Promise<void> => {

    res?.status(statusCode)?.json({

        status: "failed",
        success: false,
        message: message,

    })

}

export default errorResponse;