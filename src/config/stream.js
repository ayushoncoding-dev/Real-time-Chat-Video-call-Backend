

import { StreamChat } from "stream-chat";
import "dotenv/config";

const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_API_SECRET;

if (!apiKey || !apiSecret) {
  console.error("❌ Stream API key or Secret is missing");
}

const streamClient = StreamChat.getInstance(apiKey, apiSecret);

// 🔹 Single user upsert
export const upsertStreamUser = async (userData) => {
  try {
    await streamClient.upsertUser({
      id: userData.id,
      name: userData.name,
      image: userData.image || "",
      email: userData.email || "",
    });

    return userData;
  } catch (error) {
    console.error("❌ Error upserting Stream user:", error.message);
  }
};

// 🔹 Token generate karne ke liye
export const generateStreamToken = (userId) => {
 try {
  const userIdStr = userId.toString()
  return streamClient.createToken(userIdStr)

  
 } catch (error) {
  console.log("Error generating Stream token: ", error)
  
 }
};
