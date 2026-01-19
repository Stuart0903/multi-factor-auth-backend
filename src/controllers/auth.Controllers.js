
import bcrypt from "bcrypt"
import User from "../model/userModel.js"
import speakeasy from "speakeasy"
import qrcode from "qrcode"
import jwt from "jsonwebtoken"

export const createUser = async(req, res) => {
    try{
        const {username, password} = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username,
            password: hashedPassword,
            isMfaActive: false,
        });
        console.log("New User", newUser)

        await newUser.save();

        res.status(200).json({
            message: "User has been created Successfully"
        })
    }catch(err){
        console.log("Error:", err.message);
        res.status(401).json({
            message: err.message
        })
    }
}

export const loginUser = async(req, res)=> {
    console.log("The authenticated user is: ", req.user);
    res.status(200).json({
        message: "User logged in successfully", 
        username: req.user.username,
        isMfaActive: req.user.isMfaActive
    }) 
}

export const AuthStatus = async(req, res)=> {
    if(req.user){
        res.status(200).json({
            message: "User logged in successfully", 
            username: req.user.username,
            isMfaActive: req.user.isMfaActive
        });

    }else{
        res.status(401).json({message: "Unauthorized user"})
    }

}

export const logoutUser = async(req, res)=> {
    if(!req.user) res.status(401).json({message: "Unauthorized user"});
    req.logout((err) => {
        if(err) return res.status(400).json({message: "User not logged in"});
        return res.status(200).json({message: "User logged out"})
    
    });
}

export const setup2FA = async(req, res)=> {
    try{
        console.log("The req. user is", req.user)
        const user = req.user;

        var secret = speakeasy.generateSecret();

        console.log("The secret object is: ", secret);

        user.twoFactorSecret = secret.base32
        user.isMfaActive = true
        await user.save();

        const url = speakeasy.otpauthURL({
            secret: secret.base32,
            label: `${req.user.username}`,
            issuer: "Arpan@gmail.com", 
            encoding: "base32"
        });

        const qrImageUrl = await qrcode.toDataURL(url);


        res.status(201).json({
            message: "setup successfully",
            //secret: secret.base32,
            qrCode: qrImageUrl,
        })


    }catch(error){
        res.status(500).json({
            error: "Error setting up 2FA", message: error
        })

    }
    
}

export const verify2FA = async(req, res)=> {
    const {token} = req.body;
    const user = req.user;

    const verified = speakeasy.totp({
        secret: user.twoFactorSecret,
        encoding: "base32",
        token
    });
    if(verified){
        const jwtToken = jwt.sign({
            username: user.username
        }, process.env.JWT_SECRET,
        {expiresIn: "1hr"}  
    );
    res.status(200).json({
        message: "2FA setup successful",
        token: jwtToken
    })
    }else{
        res.status(400).json({message: "Invalid 2FA token"})
    } 
}

export const reset2FA = async(req, res)=> {
    try{
        const user = req.user;
        user.twoFactorSecret = "";
        user.isMfaActive= false;
        await user.save();
        res.status(200).json({
            message: "2FA reset successfully"
        })

    }catch(error){
        res.status(500).json({
            error: "Error resetting 2FA", message: error
        })
    }
}



