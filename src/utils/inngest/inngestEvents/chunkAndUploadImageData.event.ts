import { CharacterTextSplitter } from "@langchain/textsplitters";
import getTextSplitter from "../../utilities/getTextSplitter";
import getInngestClient from "../inngestClient/innngest.client";
import tesseract from "tesseract.js";
import getAIEmbeddings from "../../utilities/getAIEmbeddings";
import getQdrantClient from "../../utilities/getQdrantClient";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { QdrantVectorStore } from "@langchain/qdrant";

import {Document} from "langchain/document";

export const chunkAndUploadImageData = getInngestClient.createFunction(

    {id: "chunk-and-upload-image-data"},
    {event: "file/chunkAndUploadImageData"},


    async({event, step}) => {

        const {filePath, userId} = event.data;

        try {

            const chunkedData = await step.run("chunkedData", async() => {

                const imageDocLoader = await tesseract.recognize(filePath, "eng");
                const textSplitter = getTextSplitter(300);

                const texts = await (textSplitter as CharacterTextSplitter).splitText(imageDocLoader.data.text);

                console.log("data getting from image", texts);

                const allDocs: Document[] = [];

                for(const text of texts){

                    const document = new Document({pageContent: text});

                    allDocs.push(document);


                }


                return allDocs;


            });

            await step.run("uploadData", async() => {

                const allDocs = chunkedData;

                // console.log("The chunked all docs data is",allDocs);

                const embeddings = getAIEmbeddings();

                const quadrantClient = getQdrantClient(embeddings as GoogleGenerativeAIEmbeddings, userId);

                await (quadrantClient as QdrantVectorStore).addDocuments(allDocs);

                console.log("The docs uploaded successfully");

            })
            
            
            
        } catch (error) {

            console.log(error);
            
        }

    }

)