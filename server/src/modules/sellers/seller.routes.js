import { Router } from "express";

import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

import {
  submitSellerApplication,
} from "./seller.controller.js";

const router = Router();

router.post(
  "/applications",
  authenticateUser,
  authorizeRoles("customer"),
  submitSellerApplication
);

export default router;