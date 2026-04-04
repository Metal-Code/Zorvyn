import { Router } from "express"
import {
  getSummary,
  getTrends,
  getCategoryBreakdown,
  getRecentActivity,
} from "../controllers/dashboard.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js"
import { authorizeRoles } from "../middleware/role.middleware.js"

const router = Router()

// all roles
router.get(
  "/summary",
  verifyJWT,
  authorizeRoles("ADMIN", "ANALYST", "VIEWER"),
  getSummary
)

// analyst + admin only
router.get(
  "/trends",
  verifyJWT,
  authorizeRoles("ADMIN", "ANALYST"),
  getTrends
)

// analyst + admin only
router.get(
  "/categories",
  verifyJWT,
  authorizeRoles("ADMIN", "ANALYST"),
  getCategoryBreakdown
)

// all roles
router.get(
  "/recent",
  verifyJWT,
  authorizeRoles("ADMIN", "ANALYST", "VIEWER"),
  getRecentActivity
)

export default router