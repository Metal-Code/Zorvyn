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

router.post(
  "/",
  verifyJWT,
  authorizeRoles("ADMIN"),
  createRecord
)

router.get(
  "/",
  verifyJWT,
  authorizeRoles("ADMIN", "ANALYST", "VIEWER"),
  getAllRecords
)

router.get(
  "/:id",
  verifyJWT,
  authorizeRoles("ADMIN", "ANALYST", "VIEWER"),
  getRecordById
)

router.patch(
  "/:id",
  verifyJWT,
  authorizeRoles("ADMIN"),
  updateRecord
)

router.delete(
  "/:id",
  verifyJWT,
  authorizeRoles("ADMIN"),
  deleteRecord
)

export default router