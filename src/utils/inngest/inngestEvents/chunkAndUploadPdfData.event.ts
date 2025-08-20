import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import getInngestClient from "../inngestClient/innngest.client";
import getTextSplitter from "../../utilities/getTextSplitter";
import { CharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "langchain/document";
import getQdrantClient from "../../utilities/getQdrantClient";
import { QdrantVectorStore } from "@langchain/qdrant";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import getAIEmbeddings from "../../utilities/getAIEmbeddings";

export const chunkAndUploadPdfData = getInngestClient.createFunction(


    { id: "chunk-and-upload-pdf-data" },
    { event: "file/chunkAndUploadPdfData" },

    async ({ event, step }) => {

        const { filePath, chunkSize, userId } = event.data;

        if(!filePath || !chunkSize || !userId){

            throw new Error("Please Provide FilePath, chunksize And userId");

        }

        console.log("filepath", filePath);
        console.log("chunk size", chunkSize);

        console.log("The user id we are getting in chunkAndUploadPdfData is", userId);

        try {

            const chunkedData = await step.run("chunkPdfData", async () => {

                const docsLoader = new PDFLoader(filePath);

                const docs = await docsLoader.load();

                // console.log("Files  are", docs[0]);

                const textSplitter = getTextSplitter(chunkSize);

                const allDocs: Document[] = [];

                for (const doc of docs) {

                    const texts = await (textSplitter as CharacterTextSplitter).splitText(doc.pageContent);

                    for (const text of texts) {

                        allDocs.push(new Document({ pageContent: text }));

                    }

                }

                // console.log("chunked data is", allDocs);
                return allDocs;

            });

            await step.run("uploadChunkedData", async () => {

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