"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const router = (0, express_1.Router)();
// Multer storage
const storage = multer_1.default.diskStorage({
    destination: "uploads/",
    filename: (req, file, cb) => {
        cb(null, "Node_" + Date.now() + path_1.default.extname(file.originalname));
    }
});
const upload = (0, multer_1.default)({ storage });
// ===== File Upload API =====
router.post("/upload-file", upload.single("file"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }
        res.json({
            message: "File uploaded successfully",
            filename: req.file.filename,
            filepath: `/uploads/${req.file.filename}`
        });
    }
    catch (error) {
        res.status(500).json({ error: "File upload failed" });
    }
});
// ---- PHYSICAL PATH ----
const physicalPath = "D:/ABCD/nodefileupload"; // <-- your desired location
// Create folder if not exists
if (!fs_1.default.existsSync(physicalPath)) {
    fs_1.default.mkdirSync(physicalPath, { recursive: true });
}
// ---- Multer Storage to Physical Path ----
const storage1 = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, physicalPath); // <--- upload directly to physical location
    },
    filename: (req, file, cb) => {
        cb(null, "NodePhy_" + Date.now() + path_1.default.extname(file.originalname));
    }
});
const upload1 = (0, multer_1.default)({ storage: storage1 });
// ---- API ROUTE ----
router.post("/upload-file-physical", upload1.single("file"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }
        res.json({
            message: "Uploaded to physical path successfully",
            savedTo: physicalPath,
            filename: req.file.filename,
            fullPath: `${physicalPath}/${req.file.filename}`
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Upload failed" });
    }
});
router.post("/upload-multiple", upload1.array("files", 10), (req, res) => {
    try {
        if (!req.files || !req.files.length) {
            return res.status(400).json({ error: "No files uploaded" });
        }
        const uploadedFiles = req.files.map(f => ({
            filename: f.filename,
            filepath: `${physicalPath}/${f.filename}`
        }));
        res.json({
            message: "Multiple files uploaded successfully",
            files: uploadedFiles
        });
    }
    catch (error) {
        res.status(500).json({ error: "Multiple file upload failed" });
    }
});
router.post("/upload-base64", async (req, res) => {
    try {
        const { fileName, base64 } = req.body;
        if (!fileName || !base64) {
            return res.status(400).json({ message: "fileName and base64 required" });
        }
        const base64Data = base64.replace(/^data:.+;base64,/, "");
        const uploadDir = path_1.default.join(__dirname, "../uploads");
        if (!fs_1.default.existsSync(uploadDir)) {
            fs_1.default.mkdirSync(uploadDir, { recursive: true });
        }
        const filePath = path_1.default.join(uploadDir, fileName);
        fs_1.default.writeFileSync(filePath, base64Data, "base64");
        res.json({
            message: "File uploaded successfully",
            filePath: filePath.replace(/\\/g, "/")
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Upload failed" });
    }
});
router.post("/upload-base64-physical", async (req, res) => {
    try {
        const { fileName, base64 } = req.body;
        if (!fileName || !base64) {
            return res.status(400).json({ message: "fileName and base64 required" });
        }
        // Get physical path from .env
        const uploadDir = process.env.FILE_UPLOAD_PATH;
        if (!uploadDir) {
            return res.status(500).json({ message: "FILE_UPLOAD_PATH not set in .env" });
        }
        // Remove Base64 header
        const base64Data = base64.replace(/^data:.*;base64,/, "");
        // Create folder (physical path) if not exists
        if (!fs_1.default.existsSync(uploadDir)) {
            fs_1.default.mkdirSync(uploadDir, { recursive: true });
        }
        const filePath = path_1.default.join(uploadDir, fileName);
        // Write file
        fs_1.default.writeFileSync(filePath, base64Data, "base64");
        res.json({
            message: "File uploaded successfully",
            filePath
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Upload failed", error });
    }
});
exports.default = router;
