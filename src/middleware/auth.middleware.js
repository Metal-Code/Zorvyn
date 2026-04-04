import jwt from "jsonwebtoken"
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const verifyJWT = asyncHandler(async (req, res, next) => {
 
  const token =
    req.cookies?.token ||
    req.header("Authorization")?.replace("Bearer ", "")

  if (!token) {
    throw new ApiError(401, "Unauthorized request")
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET)

  const user = await User.findById(decoded._id).select("-password")

  if (!user) {
    throw new ApiError(401, "Invalid token")
  }

  if (user.status === "INACTIVE") {
    throw new ApiError(403, "Your account has been deactivated")
  }

  req.user = user
  next()
})