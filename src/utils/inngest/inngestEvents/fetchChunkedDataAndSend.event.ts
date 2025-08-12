import { QdrantVectorStore } from "@langchain/qdrant";
import getAIEmbeddings from "../../utilities/getAIEmbeddings";
import getQdrantClient from "../../utilities/getQdrantClient";
import getInngestClient from "../inngestClient/innngest.client";
import errorResponse from "../../utilities/errorResponse";
import successResponse from "../../utilities/successResponse";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

import { Request, Response } from "express";

export const fetchChunkedDataAndSend = getInngestClient.createFunction(

    {id: "fetch-chunked-data-and-send"},
    {event: "file/fetchChunkedDataAndSend"},

    async({event}) => {

        const {userQuery}: {userQuery: string} = event?.data;

        try {

            const embeddings = getAIEmbeddings();

            const quadrantClient = getQdrantClient(embeddings as GoogleGenerativeAIEmbeddings);

            const retriever = (quadrantClient as QdrantVectorStore).asRetriever({

                k: 2,

            })


            const result = await retriever.invoke(userQuery?.toString());

            if (!result) {

                throw new Error("There is no data to match with your query");
            }

            
        } catch (error) {

            console.log(error);
            
        }

    }

)