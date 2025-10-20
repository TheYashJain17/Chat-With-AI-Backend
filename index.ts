import app from "./src/app";

import {configDotenv} from "dotenv";

configDotenv();

const port: number = Number(process.env.PORT) | 8006;

app?.listen(port, () => {

    console.log(`Server is listening on PORT ${port}`);

})
