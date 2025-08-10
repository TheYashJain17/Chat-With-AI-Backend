import { QdrantVectorStore } from "@langchain/qdrant";
import getAIEmbeddings from "../../utilities/getAIEmbeddings";
import getQdrantClient from "../../utilities/getQdrantClient";
import getInngestClient from "../inngestClient/innngest.client";
import errorResponse from "../../utilities/errorResponse";
import successResponse from "../../utilities/successResponse";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

export const fetchChunkedDataAndSend = getInngestClient.createFunction(

    {id: "fetch-chunked-data-and-send"},
    {event: "file/fetchChunkedDataAndSend"},

    async({event}) => {

        const {userQuery,req,res,quadrantClient} = event?.data;

        try {

            // const embeddings = getAIEmbeddings();

            // const quadrantClient = getQdrantClient(embeddings as GoogleGenerativeAIEmbeddings);

            const retriever = (quadrantClient as QdrantVectorStore).asRetriever({

                k: 2,

            })


            const result = await retriever.invoke(userQuery?.toString());

            if (!result) {

                errorResponse(req, res, 404, "There is no data to match with your query");
                return;

            }

            successResponse(req, res, 200, result);

            return;

            
        } catch (error) {

            console.log(error);
            
        }

    }

)