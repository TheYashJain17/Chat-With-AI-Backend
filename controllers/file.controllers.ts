import { config } from "dotenv";
import { Request, Response } from "express";

import multer from "multer";
import path from "path";
import errorResponse from "../src/utils/utilities/errorResponse";
import successResponse from "../src/utils/utilities/successResponse";


import { QdrantVectorStore } from "@langchain/qdrant";
import getInngestClient from "../src/utils/inngest/inngestClient/innngest.client";
import getAIResponse from "../src/utils/utilities/generateAIClient";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import getAIEmbeddings from "../src/utils/utilities/getAIEmbeddings";
import getQdrantClient from "../src/utils/utilities/getQdrantClient";
import { GENERATE_SUMMARY } from "../src/utils/prompts/prompts";

import {YoutubeLoader} from "@langchain/community/document_loaders/web/youtube";


config();




export const storage = multer.diskStorage({

    destination: function (req, file, cb) {

        cb(null, "uploads/")

    },
    filename: function (req, file, cb) {

        cb(null, file.originalname);

    }

})

const _fetchAllChunkedData = async (collectionName: string, quadrantClient: QdrantVectorStore): Promise<string[] | void> => {

    try {

        let allDataPoints: string[] = [];

        let offset = undefined;

        while (true) {

            const { points, next_page_offset } = await quadrantClient?.client?.scroll(collectionName, {

                limit: 100,
                offset,
                with_payload: true,
                with_vector: true,

            })

            // console.log("The points we are getting are", points?.map((data)=> data?.payload?.content))

            // allDataPoints = allDataPoints.concat(points);
            allDataPoints.push(JSON.stringify(points?.map(data => data?.payload?.content)));

            if (next_page_offset === null || next_page_offset === undefined) {

                break;

            }

            offset = next_page_offset;

        }

        return allDataPoints;


    } catch (error) {

        console.log(error);

    }

}

const _generateSummaryOfTheContent = async (content: string[]): Promise<string | void> => {

    try {

        const parseContent = content.join(" ");

        const response = await getAIResponse(GENERATE_SUMMARY, parseContent as string);

        console.log("The response getting in generate summary of the content is", response);

        return response;

    } catch (error) {

        console.log(error);

    }

}

export const handleUploadFile = async (req: Request, res: Response): Promise<void> => {

    try {

        const file = req.file;

        console.log("The file we are getting is", file)

        if (!file) {

            errorResponse(req, res, 400, "Please Provide File");
            return;

        }

        const userId = req.user?.id;

        console.log("The user id i am getting from req.user.id is", userId);


        const { ids } = await getInngestClient.send({

            name: "file/uploadToSupabase",
            data: { file, userId }

        })

        console.log("The ids we are getting as response is", ids);

        if (ids?.length <= 0) {

            errorResponse(req, res, 400, "Failed To Upload File");
            return;

        }

        successResponse(req, res, 200, {message: "File Uploaded Successfully", id: ids[0]});

        let fileExentsion = path.extname(file.originalname).toLowerCase();
        console.log("file extension is", fileExentsion)

        const filePath = file.path;

        if (fileExentsion === ".pdf") {

            await getInngestClient.send({

                name: "file/chunkAndUploadPdfData",
                data: {

                    filePath,
                    chunkSize: 300,
                    userId

                }

            })


        } else if (fileExentsion === ".jpeg" || fileExentsion === ".png") {

            await getInngestClient.send({

                name: "file/chunkAndUploadImageData",
                data: {

                    filePath,
                    userId

                }

            })

        }

    } catch (error) {

        console.log(error);

    }

}

export const contentRetrieverFromUploadedFile = async (req: Request, res: Response): Promise<void> => {

    try {

        const { userQuery } = req.query;

        const query: string = userQuery?.toString()?.toLowerCase() as string;

        console.log("The query we are getting is", query);

        if (!query) {

            errorResponse(req, res, 400, "Please Provide Your query");
            return;

        }

        const userId: string = req.user?.id as string;

        if(!userId){

            errorResponse(req,res,401,"Invalid User");
            return;
                
        }

        const embeddings = getAIEmbeddings();

        const quadrantClient = getQdrantClient(embeddings as GoogleGenerativeAIEmbeddings, userId);

        const retriever = (quadrantClient as QdrantVectorStore).asRetriever({ k: 2 })

        const result = await retriever.invoke(query?.toString());

        if (!result) {

            errorResponse(req, res, 404, "There is no data to match with your query");
            return;

        }

        successResponse(req, res, 200, {
            
            role: "AI",
            message: result,

        });

        return;



    } catch (error) {

        console.log(error);
        errorResponse(req, res, 500, error ? JSON.stringify(error) : "Internal Server Error");

    }

}

export const getSummaryOfUploadedFile = async (req: Request, res: Response): Promise<void> => {

    try {

        const userId: string = req.user?.id as string;

        if(!userId){

            errorResponse(req,res,401,"Invalid User");
            return;

        }



        const embeddings = getAIEmbeddings();
        const quadrantClient = getQdrantClient(embeddings as GoogleGenerativeAIEmbeddings, userId);

        const allChunkedData = await _fetchAllChunkedData(`User_${userId}_Docs`, quadrantClient as QdrantVectorStore);

        if (!allChunkedData) {

            errorResponse(req, res, 404, "Information Doesnt Exist");
            return;

        }

        const response: string = await _generateSummaryOfTheContent(allChunkedData as string[]) as string;

        if (!response) {

            errorResponse(req, res, 404, "Failed To Genererate The Summary");
            return;

        }

        successResponse(req, res, 200, {
            
            role: "AI",
            message: response

        });

        return;

    } catch (error) {

        console.log(error);

        errorResponse(req, res, 500, error ? JSON.stringify(error) : "Internal Server Error");

    }

}


export const getYoutubeVideoScript = async(req: Request, res: Response): Promise<void> => {

    try {
        
        const {url}: {url: string} = req.body;

        if(!url){

            errorResponse(req,res,400,"Please Provide Video URL");
            return;

        }

        const loader = YoutubeLoader.createFromUrl(url, {addVideoInfo: true});

        const docs = await loader.load();

        if(!docs){

            errorResponse(req,res,404,"There are no docs for this video");
            return;

        }

        successResponse(req,res,200,docs);

    } catch (error) {

        console.log(error);

        errorResponse(req,res,500,"Internal Server Error");
        
    }

}