import "dotenv/config"

import express from "express"
import cors from "cors";

import { uploadFile } from "./logic.js";

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}))

app.use(express.json());

app.post("/upload",async (req,res) =>{
    try{
        const {username,fileName,filetype} = req.body;

         if (!username || !/^[a-zA-Z0-9_-]{1,50}$/.test(username)) {
            return res.status(400).json({
                message: "Invalid username"
            });
        }

        if (!fileName || fileName !== fileName.split(/[\\/]/).pop()) {
            return res.status(400).json({
                message: "Invalid filename"
            });
        }

        const result = await uploadFile(username, {
            originalname: fileName,
            mimetype: filetype || "application/octet-stream"
        });

        res.json(result);
    }
    catch (error) {
    console.error("AWS ERROR:", error);

    res.status(500).json({
        message: error.message
    });
}
})


app.listen(process.env.PORT || 5000 ,() => {
    console.log("server started on port 5000");
})