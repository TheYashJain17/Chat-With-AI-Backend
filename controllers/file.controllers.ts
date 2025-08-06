import { Request, Response } from "express";
import { config } from "dotenv";

import multer from "multer";
import errorResponse from "../src/utils/utilities/errorResponse";
import successResponse from "../src/utils/utilities/successResponse";
import path from "path"

import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { CharacterTextSplitter } from "@langchain/textsplitters";

import { QdrantVectorStore } from "@langchain/qdrant";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

import tesseract from "tesseract.js";
import fs from "fs";

import { StorageClient } from "@supabase/storage-js";

import { Document } from "langchain/document";
import getAIResponse from "../src/utils/utilities/generateAIClient";
import getInngestClient from "../src/utils/inngest/inngestClient/innngest.client";
import getAIEmbeddings from "../src/utils/utilities/getAIEmbeddings";
import getQdrantClient from "../src/utils/utilities/getQdrantClient";
import getTextSplitter from "../src/utils/utilities/getTextSplitter";

config();

let embeddings: GoogleGenerativeAIEmbeddings;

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

        const response = await getAIResponse("You are a helpfull content anaylyzer , so i am providing you some content kindly generate a short and helpful summary with it", parseContent as string);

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

        // const storageClient = new StorageClient(process.env.SUPABASE_PROJECT_URL ?? "", {

        //     apiKey: process.env.SUPABASE_API_KEY ?? "",
        //     Authorization: `Bearer ${process.env.SUPABASE_API_KEY}`

        // });

        // const fileBody = fs.readFileSync(file.path)
        // const { data, error } = await storageClient.from("userfiles").upload(file.path, fileBody)

        // console.log("The bucket is", data);
        // console.log("The error is", error);

        const {ids} = await getInngestClient.send({

            name: "file/uploadToSupabase",
            data: {file}

        })

        console.log("The ids we are getting as response is", ids);

        if(ids?.length <= 0){

            errorResponse(req,res,400,"Failed To Upload File");
            return;

        }

        successResponse(req, res, 200, "File Uploaded Successfully");

        let fileExentsion = path.extname(file.originalname).toLowerCase();
        console.log("file extension is", fileExentsion)

        const filePath = file.path;

        if (fileExentsion === ".pdf") {

            // const docsLoader = new PDFLoader(filePath);

            // const docs = await docsLoader.load();

            // console.log("Files  are", docs[0]);

            // const  pageLength = docs.length;

            // const textSplitter = new CharacterTextSplitter({
            //     chunkSize: 300,
            //     chunkOverlap: 0,
            // });

            // const textSplitter = getTextSplitter(300);

            // const allDocs: Document[] = [];

            // for (const doc of docs) {

            //     const texts = await (textSplitter as CharacterTextSplitter).splitText(doc.pageContent);

            //     for (const text of texts) {

            //         allDocs.push(new Document({ pageContent: text }));

            //     }

            // }

            // console.log("chunked data is", allDocs)

            // embeddings = new GoogleGenerativeAIEmbeddings({

            //     model: "gemini-embedding-001",
            //     apiKey: process.env.GEMINI_API_KEY,

            // })

            // const embeddings = getAIEmbeddings();

            // console.log("the embeddings we are getting are", embeddings)

            // const quadrantClient = new QdrantVectorStore(embeddings!, {

            //     url: "http://localhost:6333",
            //     collectionName: "User Docs"

            // })
            // const quadrantClient = getQdrantClient(embeddings as GoogleGenerativeAIEmbeddings);

            // await (quadrantClient as QdrantVectorStore).addDocuments(allDocs);

            // console.log("The docs uploaded successfully");

            await getInngestClient.send({

                name: "file/chunkAndUploadPdfData",
                data: {

                    filePath,
                    chunkSize: 300

                }

            })


        } else if (fileExentsion === ".jpeg" || fileExentsion === ".png") {

            const imageDocLoader = await tesseract.recognize(file.path, "eng");

        //     console.log("image doc loader data", imageDocLoader.data.text);

        //     const textSplitter = new CharacterTextSplitter({

        //         chunkSize: 300,
        //         chunkOverlap: 0

        //     })

        const textSplitter = getTextSplitter(300);

            const texts = await (textSplitter as CharacterTextSplitter).splitText(imageDocLoader.data.text);

            console.log("data getting from image", texts);

        }



    } catch (error) {

        console.log(error);

    }

}

// export const contentRetrieverFromUploadedFile = async (req: Request, res: Response): Promise<void> => {

//     try {

//         const { userQuery } = req.query;

//         const query: string = userQuery?.toString()?.toLowerCase() as string;
//         const keywords: string[] = ["summary", "summarisation", "summarization"]

//         if (!userQuery) {

//             errorResponse(req, res, 400, "Please Provide Your query");
//             return;

//         }

//         const quadrantClient = new QdrantVectorStore(embeddings, {

//             url: "http://localhost:6333",
//             collectionName: "User Docs"


//         })

//         const allChunkedData = await _fetchAllChunkedData("User Docs", quadrantClient);

//         if (!allChunkedData) {

//             errorResponse(req, res, 404, "Information Doesnt Exist");
//             return;

//         }

//         if (keywords.some(keyword => query.includes(keyword))) {

//             const response: string = await _generateSummaryOfTheContent(allChunkedData as string[]) as string;

//             console.log("the result we are getting from content retriever from file upload is", response);

//             successResponse(req, res, 200, response);

//             return;


//         } else {

//             const retriever = quadrantClient.asRetriever({

//                 k: 2,

//             })


//             const result = await retriever.invoke(userQuery?.toString());

//             if (!result) {

//                 errorResponse(req, res, 404, "There is no data to match with your query");
//                 return;

//             }

//             successResponse(req, res, 200, result);

//             return;


//         }





//     } catch (error) {

//         console.log(error);
//         errorResponse(req, res, 500, "Internal Server Error");

//     }

// }




export const contentRetrieverFromUploadedFile = async (req: Request, res: Response): Promise<void> => {}