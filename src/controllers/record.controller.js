import { FinancialRecord } from "../models/financialRecord.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

// Create record
export const createRecord = asyncHandler(async (req, res) => {
  const { amount, type, category, date, notes } = req.body

  if (!amount || !type || !category || !date) {
    throw new ApiError(400, "Amount, type, category and date are required")
  }

  if (!["INCOME", "EXPENSE"].includes(type)) {
    throw new ApiError(400, "Type must be INCOME or EXPENSE")
  }

  if (amount <= 0) {
    throw new ApiError(400, "Amount must be greater than 0")
  }

  const record = await FinancialRecord.create({
    amount,
    type,
    category,
    date,
    notes,
    createdBy: req.user._id,
  })

  return res
    .status(201)
    .json(new ApiResponse(201, record, "Record created successfully"))
})

// Get all records with filters
export const getAllRecords = asyncHandler(async (req, res) => {
  const { type, category, startDate, endDate } = req.query

  // build filter object
  const filter = {}

  if (type) {
    if (!["INCOME", "EXPENSE"].includes(type)) {
      throw new ApiError(400, "Type must be INCOME or EXPENSE")
    }
    filter.type = type
  }

  if (category) {
    filter.category = { $regex: category, $options: "i" }
  }

  if (startDate || endDate) {
    filter.date = {}
    if (startDate) filter.date.$gte = new Date(startDate)
    if (endDate) filter.date.$lte = new Date(endDate)
  }

  const records = await FinancialRecord.find(filter)
    .populate("createdBy", "name email role")
    .sort({ date: -1 })

  return res
    .status(200)
    .json(new ApiResponse(200, records, "Records fetched successfully"))
})

// Get single record
export const getRecordById = asyncHandler(async (req, res) => {
  const record = await FinancialRecord.findById(req.params.id).populate(
    "createdBy",
    "name email role"
  )

  if (!record) {
    throw new ApiError(404, "Record not found")
  }

  return res
    .status(200)
    .json(new ApiResponse(200, record, "Record fetched successfully"))
})

// Update record
export const updateRecord = asyncHandler(async (req, res) => {
  const { amount, type, category, date, notes } = req.body

  if (type && !["INCOME", "EXPENSE"].includes(type)) {
    throw new ApiError(400, "Type must be INCOME or EXPENSE")
  }

  if (amount !== undefined && amount <= 0) {
    throw new ApiError(400, "Amount must be greater than 0")
  }

  const record = await FinancialRecord.findByIdAndUpdate(
    req.params.id,
    { amount, type, category, date, notes },
    { new: true, runValidators: true }
  )

  if (!record) {
    throw new ApiError(404, "Record not found")
  }

  return res
    .status(200)
    .json(new ApiResponse(200, record, "Record updated successfully"))
})

// Delete record
export const deleteRecord = asyncHandler(async (req, res) => {
  const record = await FinancialRecord.findByIdAndDelete(req.params.id)

  if (!record) {
    throw new ApiError(404, "Record not found")
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Record deleted successfully"))
})