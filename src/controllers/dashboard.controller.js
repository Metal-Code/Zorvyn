import { FinancialRecord } from "../models/financialRecord.model.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

// Basic summary — all roles
export const getSummary = asyncHandler(async (req, res) => {
  const summary = await FinancialRecord.aggregate([
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
  ])

  // format result
  let totalIncome = 0
  let totalExpense = 0
  let incomeCount = 0
  let expenseCount = 0

  summary.forEach((item) => {
    if (item._id === "INCOME") {
      totalIncome = item.total
      incomeCount = item.count
    } else if (item._id === "EXPENSE") {
      totalExpense = item.total
      expenseCount = item.count
    }
  })

  const netBalance = totalIncome - totalExpense

  return res.status(200).json(
    new ApiResponse(200, {
      totalIncome,
      totalExpense,
      netBalance,
      incomeCount,
      expenseCount,
      totalRecords: incomeCount + expenseCount,
    },
    "Summary fetched successfully"
    )
  )
})

// Monthly trends — analyst + admin
export const getTrends = asyncHandler(async (req, res) => {
  const trends = await FinancialRecord.aggregate([
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" },
          type: "$type",
        },
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { "_id.year": 1, "_id.month": 1 },
    },
    {
      $group: {
        _id: {
          year: "$_id.year",
          month: "$_id.month",
        },
        data: {
          $push: {
            type: "$_id.type",
            total: "$total",
            count: "$count",
          },
        },
      },
    },
    {
      $sort: { "_id.year": 1, "_id.month": 1 },
    },
  ])

  // format result
  const formatted = trends.map((item) => {
    const income = item.data.find((d) => d.type === "INCOME")
    const expense = item.data.find((d) => d.type === "EXPENSE")

    return {
      year: item._id.year,
      month: item._id.month,
      income: income ? income.total : 0,
      expense: expense ? expense.total : 0,
      net: (income ? income.total : 0) - (expense ? expense.total : 0),
    }
  })

  return res
    .status(200)
    .json(new ApiResponse(200, formatted, "Trends fetched successfully"))
})

// Category breakdown — analyst + admin
export const getCategoryBreakdown = asyncHandler(async (req, res) => {
  const categories = await FinancialRecord.aggregate([
    {
      $group: {
        _id: { category: "$category", type: "$type" },
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { total: -1 },
    },
    {
      $group: {
        _id: "$_id.type",
        categories: {
          $push: {
            category: "$_id.category",
            total: "$total",
            count: "$count",
          },
        },
        typeTotal: { $sum: "$total" },
      },
    },
  ])

  return res
    .status(200)
    .json(
      new ApiResponse(200, categories, "Category breakdown fetched successfully")
    )
})

// Recent activity — all roles
export const getRecentActivity = asyncHandler(async (req, res) => {
  const recent = await FinancialRecord.find()
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 })
    .limit(10)

  return res
    .status(200)
    .json(
      new ApiResponse(200, recent, "Recent activity fetched successfully")
    )
})