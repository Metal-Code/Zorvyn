import { Router } from "express"
import {
  createRecord,
  getAllRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} from "../controllers/record.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js"
import { authorizeRoles } from "../middleware/role.middleware.js"

const router = Router()

// create — admin only
router.post(
  "/",
  verifyJWT,
  authorizeRoles("ADMIN"),
  createRecord
)

// get all — all roles
router.get(
  "/",
  verifyJWT,
  authorizeRoles("ADMIN", "ANALYST", "VIEWER"),
  getAllRecords
)

// get single — all roles
router.get(
  "/:id",
  verifyJWT,
  authorizeRoles("ADMIN", "ANALYST", "VIEWER"),
  getRecordById
)

// update — admin only
router.patch(
  "/:id",
  verifyJWT,
  authorizeRoles("ADMIN"),
  updateRecord
)

// delete — admin only
router.delete(
  "/:id",
  verifyJWT,
  authorizeRoles("ADMIN"),
  deleteRecord
)

export default router