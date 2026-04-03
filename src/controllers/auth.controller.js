import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

// Register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body

  // validation
  if (!name || !email || !password) {
    throw new ApiError(400, "Name, email and password are required")
  }

  // check if user already exists
  const existingUser = await User.findOne({ email })
  if (existingUser) {
    throw new ApiError(409, "User with this email already exists")
  }

  // create user
  const user = await User.create({
    name,
    email,
    password,
    role: role || "VIEWER",
  })

  // return response without password
  const createdUser = await User.findById(user._id).select("-password")

  return res
    .status(201)
    .json(new ApiResponse(201, createdUser, "User registered successfully"))
})

// Login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  // validation
  if (!email || !password) {
    throw new ApiError(400, "Email and password are required")
  }

  // find user
  const user = await User.findOne({ email })
  if (!user) {
    throw new ApiError(404, "User does not exist")
  }

  // check if user is active
  if (user.status === "INACTIVE") {
    throw new ApiError(403, "Your account has been deactivated")
  }

  // check password
  const isPasswordValid = await user.isPasswordCorrect(password)
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid credentials")
  }

  // generate token
  const token = user.generateToken()

  // return response
  const loggedInUser = await User.findById(user._id).select("-password")

  return res
    .status(200)
    .cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    })
    .json(
      new ApiResponse(200, { user: loggedInUser, token }, "Login successful")
    )
})

// Logout
export const logout = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    })
    .json(new ApiResponse(200, {}, "Logout successful"))
})

// Get current user
export const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current user fetched successfully"))
})