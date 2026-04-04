// import express from "express"
// import cors from "cors"

// const app = express()

// app.use(cors())
// app.use(express.json())
// app.use(express.urlencoded({ extended: true }))

// // routes will be imported here later

// export default { app }
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
// routes import
import authRouter from "./routes/auth.routes.js"
import userRouter from "./routes/user.routes.js"
import recordRouter from "./routes/record.routes.js"
import dashboardRouter from "./routes/dashboard.routes.js"

const app = express();

app.use(cors({
    origin : process.env.CORS_ORIGIN,
    credentials : true
}))

app.use(express.json({
    limit : "16kb"
}))

app.use(express.urlencoded({
    extended : true,
    limit : "16kb"
}))

app.use(express.static("public"))

app.use(cookieParser())


//routes import
// import userRouter from './routes/user.routes.js';


//routes declaration
// app.use("/api/v1/users", userRouter)

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500
  const message = err.message || "Internal Server Error"

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors: err.errors || [],
  })
})



// routes declaration
app.use("/api/v1/auth", authRouter)
app.use("/api/v1/users", userRouter)
app.use("/api/v1/records", recordRouter)
app.use("/api/v1/dashboard", dashboardRouter)

export { app }