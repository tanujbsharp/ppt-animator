import express from "express";
import cors from "cors";
import uploadRoutes from "./routes/upload.js";

const app = express();
app.use(cors());
app.use("/uploads", express.static("uploads"));
app.use("/api", uploadRoutes);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));