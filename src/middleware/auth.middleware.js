import jwt from "jsonwebtoken"
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const verifyJWT = asyncHandler(async (req, res, next) => {
  // get token from cookies or header
  const token =
    req.cookies?.token ||
    req.header("Authorization")?.replace("Bearer ", "")

  if (!token) {
    throw new ApiError(401, "Unauthorized request")
  }

  // verify token
  const decoded = jwt.verify(token, process.env.JWT_SECRET)

  // find user
  const user = await User.findById(decoded._id).select("-password")

  if (!user) {
    throw new ApiError(401, "Invalid token")
  }

  // check if user is active
  if (user.status === "INACTIVE") {
    throw new ApiError(403, "Your account has been deactivated")
  }

  // attach user to request
  req.user = user
  next()
})