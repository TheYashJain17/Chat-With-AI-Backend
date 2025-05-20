import { Request, Response } from "express"

const successResponse = async(req: Request, res: Response, statusCode: number, data: [] | object | string): Promise<void> => {

    res?.status(statusCode)?.json({

        status: "success",
        success: true,
        data: {

            data,
        
        }

    })

}

export default successResponse;
