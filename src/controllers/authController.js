
import User from "../models/User.js"
import jwt  from "jsonwebtoken"
import bcrypt  from "bcryptjs";
import { upsertStreamUser } from "../config/stream.js";


export async function signup(req,res) {
    

    try{
        //fetch data
    const {email, password, fullName } = req.body;
        //validation
        if(!email || !password || !fullName){
            return res.status(400).json({
                success:false,
                message: "All fields are required"})
        }
        
        if(password.length<6){
            return res.status(400).json({
                 success:false,
                message:"Password must be at least 6  characters "})
        }
        //checking email format is correct or not
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!emailRegex.test(email)){
            return res.status(400).json({
                success:false,
                message:"Invalid email format"
            })
        }

//check user is already exists , if exist then return false
        const existingUser = await User.findOne({email})
        if(existingUser){
            return res.status(400).json({
                success:false,
                message:"User with this email is  already registered , please use different email"

            })
        }

        //generate random image for use profile
        const index = Math.floor(Math.random() * 100)+1;

        const randomAvatar=  `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(email)}`;
     


     


        //create entry in db 
        const newUser = await User.create({
            email,
            fullName,
            password,
            profilePic:randomAvatar,
        })
       

        //TODO : create user in stream git as well
        try {
  await upsertStreamUser({
    id: newUser._id.toString(),
    name: newUser.fullName,
    image: newUser.profilePic || "",
    email: newUser.email,
  });

//   console.log(`✅ Stream User created for ${newUser.fullName}`);
} catch (error) {
  console.error("❌ Error creating Stream User:", error.message);
}




    //generate token 
        const token = jwt.sign({userId:newUser._id}, process.env.JWT_SECRET_KEY, {
            expiresIn: "1d"
        })
//set cookie
  res.cookie("jwt", token, {
  httpOnly: true,
  secure: true,   // must be false on localhost
  sameSite: "none", // or "strict"
  maxAge: 7 * 24 * 60 * 60 * 1000
});




    res.status(201).json({success:true, user:newUser})




    }catch(error){
        console.log("Error in SignUp constroller ", error)
        res.status(500).json({message: "Internal Server Error"})
        
    }
    
}
export async function login(req,res) {
    try{
        //data fetch
        const {email, password} = req.body;
        if(!email || !password){
            return res.status(402).json({
                success:false,
                message:"All fields are required"
            })
        }
        //if user don't exist then signup first
        const user = await User.findOne({ email })
        if(!user){
            return res.status(400).json({
                success:false,
                message:"Please Enter valid email & passwords"
            })
        }
        //match password
        const isPasswordCorrect = await user.matchPassword(password)
        if(!isPasswordCorrect) return res.status(401).json({success:false,
            message:"INVALID EMAIL AND PASSWORD"
        })
        //generate
         const token = jwt.sign({userId:user._id}, process.env.JWT_SECRET_KEY, {
            expiresIn: "7d"
        })
//set cookie
     res.cookie("jwt", token, {
  httpOnly: true,
  secure: true,   // must be false on localhost
  sameSite: "none", // or "strict"
  maxAge: 7 * 24 * 60 * 60 * 1000
});

        res.status(200).json({success:true, user})

    }catch(error){
        console.log("Error in login Controller", error.message)
        res.status(500).json({ message:"Internal Server error "})

    }
    
}
export async function logout(req,res) {
    res.clearCookie("jwt", {
  httpOnly: true,
  secure: true,
  sameSite: "none",
});
    res.status(200).json({success:true, message:"Logout Successfully"})

    
}

export async function onboard(req, res) {
    try{
        const userId = req.user._id;
    const {fullName, bio, nativeLanguage, learningLanguage, location}=  req.body

    if(!fullName|| !bio || !nativeLanguage || !learningLanguage || !location){
        return res.status(400).json({message: "All fields are required",
            missingFields: [
                !fullName && "fullName",
                !bio && "bio",
                !nativeLanguage && "nativeLanguage",
                !learningLanguage && "learningLanguage",
                !location && "location",
            ].filter(Boolean),
        })
    } 

    const updatedUser = await User.findByIdAndUpdate(userId, {
        ...req.body ,
        isOnboarded:true,


    },{new:true})

    if(!updatedUser) return res.status(404).json({message:"User not found "})
//todo : update the user in stream
    try{
        await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullName,
        image: updatedUser.profilePic || "",

    })
    // console.log(`Stream user updated after onboarding for ${updatedUser.fullName}`)

    }
    
    catch(streamError){
        console.log("Error updating Stream user during onboarding : ", streamError.message)

    }





    //
        res.status(200).json({ success:true, user: updatedUser})


    }catch(error){
        console.log("onboarding error",error)
        res.status(500).json({message: "Internal Server Error"})
    }

    
}