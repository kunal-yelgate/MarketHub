
import { Router } from "express";

import { register } from "./auth.controller.js";
import { loginUser } from "./login.controller.js";
import { refreshAccessToken } from "./refresh-token.controller.js";
import { logoutUser } from "./logout.controller.js";
import { authenticateUser } from "../../middleware/auth.middleware.js";
import { getCurrentUser } from "./me.controller.js";


const router = Router();

router.post("/register", register);
router.post("/login", loginUser);
router.post("/refresh", refreshAccessToken);
router.post("/logout", logoutUser);
router.get("/me", authenticateUser, getCurrentUser);


export default router;
