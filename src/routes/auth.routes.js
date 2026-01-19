import { Router } from "express";
import {
    loginUser, 
    createUser, 
    AuthStatus, 
    logoutUser, 
    setup2FA,
    verify2FA,
    reset2FA
} from "../controllers/auth.Controllers.js"
import passport from "passport"


const router = Router();

// Register User
router.post("/register", createUser);
//Login user
router.post("/login",passport.authenticate("local"), loginUser );
//Auth Status Route
router.get("/status", AuthStatus);
//Logout Route
router.post("/logout", logoutUser)


// 2FA setup
router.post("/2fa/setup",(req, res, next)=> {
    if(req.isAuthenticated()) return next();
    res.status(401).json({message: "Unauthorized"})
}, 
setup2FA);
// verify Route
router.post("/2fa/verify", (req, res, next)=> {
    if(req.isAuthenticated()) return next();
    res.status(401).json({message: "Unauthorized"})
}, verify2FA);
// Reset Route
router.post("/2fa/reset", (req, res, next)=> {
    if(req.isAuthenticated()) return next();
    res.status(401).json({message: "Unauthorized"})
}, reset2FA);

export default router;