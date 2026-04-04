import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

// Get all users
export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password")

  return res
    .status(200)
    .json(new ApiResponse(200, users, "Users fetched successfully"))
})

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password")

  if (!user) {
    throw new ApiError(404, "User not found")
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "User fetched successfully"))
})

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body

  if (!role || !["VIEWER", "ANALYST", "ADMIN"].includes(role)) {
    throw new ApiError(400, "Invalid role. Must be VIEWER, ANALYST or ADMIN")
  }

  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, "You cannot change your own role")
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true }
  ).select("-password")

  if (!user) {
    throw new ApiError(404, "User not found")
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "User role updated successfully"))
})

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body

  if (!status || !["ACTIVE", "INACTIVE"].includes(status)) {
    throw new ApiError(400, "Invalid status. Must be ACTIVE or INACTIVE")
  }

  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, "You cannot change your own status")
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  ).select("-password")

  if (!user) {
    throw new ApiError(404, "User not found")
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "User status updated successfully"))
})