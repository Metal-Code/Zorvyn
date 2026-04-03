import { Router } from "express"
import {
  getAllUsers,
  getUserById,
  updateUserRole,
  updateUserStatus,
} from "../controllers/user.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js"
import { authorizeRoles } from "../middleware/role.middleware.js"

const router = Router()

// all routes are admin only
router.get("/", verifyJWT, authorizeRoles("ADMIN"), getAllUsers)
router.get("/:id", verifyJWT, authorizeRoles("ADMIN"), getUserById)
router.patch("/:id/role", verifyJWT, authorizeRoles("ADMIN"), updateUserRole)
router.patch("/:id/status", verifyJWT, authorizeRoles("ADMIN"), updateUserStatus)

export default router