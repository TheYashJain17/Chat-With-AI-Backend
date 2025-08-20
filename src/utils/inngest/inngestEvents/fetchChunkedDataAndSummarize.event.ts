import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import getAIEmbeddings from "../../utilities/getAIEmbeddings";
import getQdrantClient from "../../utilities/getQdrantClient";
import getInngestClient from "../inngestClient/innngest.client";
import { QdrantVectorStore } from "@langchain/qdrant";
import getAIResponse from "../../utilities/generateAIClient";
import errorResponse from "../../utilities/errorResponse";
import successResponse from "../../utilities/successResponse";
import express,  { Request, Response } from "express";

const _fetchAllChunkedData = async (collectionName: string, quadrantClient: QdrantVectorStore): Promise<string[] | void> => {

    try {

        let allDataPoints: string[] = [];

        let offset = undefined;

        while (true) {

            // console.log("The client from qdrantClient is", quadrantClient?.client);

            const { points, next_page_offset } = await quadrantClient?.client?.scroll(collectionName, {

                limit: 100,
                offset,
                with_payload: true,
                with_vector: true,

            })

            // console.log("The points we are getting are", points?.map((data)=> data?.payload?.content));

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


export const fetchChunkedDataAndSummarize = getInngestClient.createFunction(

    { id: "fetch-chunked-data-and-summarize" },
    { event: "file/fetchChunkedDataAndSummarize" },

    async ({ event, step }) => {

        // const { req, res }: {req: Request, res: Response} = event?.data;

        const {userId} = event.data;

        const embeddings = getAIEmbeddings();

        const quadrantClient = getQdrantClient(embeddings as GoogleGenerativeAIEmbeddings, userId);

            // console.log("The client from qdrantClient is from line 87", quadrantClient?.client);


        try {

            const allChunkedData =
                await step.run("fetchAllChunkedData", async () => {

                    // const embeddings = getAIEmbeddings();

                    // const quadrantClient = getQdrantClient(embeddings as GoogleGenerativeAIEmbeddings);

                    const allChunkedData = await _fetchAllChunkedData(`User_${userId}_Docs`, quadrantClient as QdrantVectorStore);

                    if (!allChunkedData) {

                        throw new Error("There is no chunked Data");

                    }

                    return allChunkedData;

                });
            await step.run("summariseAllFetchedData", async () => {

                const chunkedData = allChunkedData;

                const response: string = await _generateSummaryOfTheContent(chunkedData as string[]) as string;

                console.log("the result we are getting from content retriever from file upload is", response);

            })



        } catch (error) {

            console.log(error);

        }



    }


)