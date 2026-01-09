import mongoose from "mongoose"
import "dotenv/config"

export async function connect() {
   try{
     await mongoose.connect(process.env.DATABASE_URL)
     console.log("DB Successfully Connected")
   }catch(error){
    console.error(" DB Connectionn Failed: ", error.message)
    process.exit(1);
   }
    
}

