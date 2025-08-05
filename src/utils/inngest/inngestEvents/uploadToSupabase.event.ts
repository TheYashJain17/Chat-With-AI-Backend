import { StorageClient } from "@supabase/storage-js";
import getInngestClient from "../inngestClient/innngest.client";
import fs from "fs";

import { config } from "dotenv";

config();

export const onFileUpload = getInngestClient?.createFunction(

    { id: "upload-to-supabase" },
    { event: "file/uploadToSupabase" },

    async ({ event }) => {

        try {

            const {file} = event?.data;

            // console.log("The file we are getting is line 20 inngest event",file);

            if(!file){

                throw new Error("Please Provide File");

            }
            const storageClient = new StorageClient(process.env.SUPABASE_PROJECT_URL ?? "", {

                apiKey: process.env.SUPABASE_API_KEY ?? "",
                Authorization: `Bearer ${process.env.SUPABASE_API_KEY}`

            });

            // console.log("The storage client is",storageClient);

            // console.log("The url we are getting is", process.env.SUPABASE_API_KEY);
            // console.log("The apiKey we are getting is", process.env.SUPABASE_API_KEY);


            const fileBody = fs.readFileSync(file.path)
            const { data, error } = await storageClient.from("userfiles").upload(file.path, fileBody)

            // const {data,error} = await storageClient.listBuckets();


            // console.log("The bucket is", data);
            // console.log("The error is", error);

            return {data,error};


        } catch (error) {

            console.log(error);

        }

    }


)