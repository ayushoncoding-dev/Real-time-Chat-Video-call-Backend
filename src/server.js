

import express from "express"
import {connect} from "./config/database.js"
import "dotenv/config"
import cookieParser from "cookie-parser"
import cors from "cors"
import authRoute from "./routes/authRoute.js"
import userRoutes from "./routes/userRoutes.js"
import chatRoutes from "./routes/chatRoutes.js"


const app = express()
const PORT = process.env.PORT||4000

app.use(cors({
  origin: [
    "http://localhost:5173", // local dev
    "https://real-time-chat-video-call.netlify.app" ,// production frontend
    "https://6973d469c7b456c57acc9359--real-time-chat-video-call.netlify.app"

  ],
  methods: ["GET","POST","PATCH","DELETE","OPTIONS","PUT"],
  credentials: true,
}));



app.use(express.json())
app.use(cookieParser())




app.use("/api/auth", authRoute)
app.use("/api/users", userRoutes)
app.use("/api/chat", chatRoutes)




app.listen(PORT, ()=>{
    console.log(`Server is running on Port ${PORT}`)
    connect();
})