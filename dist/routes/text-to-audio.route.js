"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importStar(require("express"));
const multer_1 = __importDefault(require("multer"));
const cors_1 = __importDefault(require("cors"));
const tesseract_js_1 = __importDefault(require("tesseract.js"));
const gtts_1 = __importDefault(require("gtts"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
// google-translate-api-x
const translate = require("google-translate-api-x");
const router = (0, express_1.Router)();
// Enable CORS
router.use((0, cors_1.default)());
/* ---------------------------
   SAVE ORIGINAL FILE NAME
----------------------------*/
const uploadStorage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path_1.default.join(__dirname, "../uploads");
        if (!fs_1.default.existsSync(uploadDir))
            fs_1.default.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname); // ← SAVE ORIGINAL FILENAME
    }
});
const upload = (0, multer_1.default)({ storage: uploadStorage });
/* ---------------------------
      AUDIO FOLDER
----------------------------*/
const audioDir = path_1.default.join(__dirname, "../audio");
if (!fs_1.default.existsSync(audioDir)) {
    fs_1.default.mkdirSync(audioDir, { recursive: true });
}
// Serve audio files publicly
router.use("/audio", express_1.default.static(audioDir));
router.post("/upload", upload.single("image"), async (req, res) => {
    try {
        if (!req.file)
            return res.status(400).json({ error: "No image uploaded" });
        console.log("Saved file:", req.file); // DEBUG
        const filePath = req.file.path;
        /* ---------------------------
               OCR
        ----------------------------*/
        const { data: { text }, } = await tesseract_js_1.default.recognize(filePath, "eng");
        /* ---------------------------
               TRANSLATE
        ----------------------------*/
        const translated = await translate(text, { to: "bn" });
        const bengaliText = translated.text;
        /* ---------------------------
               TTS - ENGLISH
        ----------------------------*/
        const englishFile = `english_${Date.now()}.mp3`;
        const englishAudioPath = path_1.default.join(audioDir, englishFile);
        const englishSpeech = new gtts_1.default(text, "en");
        await new Promise((resolve, reject) => {
            englishSpeech.save(englishAudioPath, (err) => err ? reject(err) : resolve());
        });
        /* ---------------------------
               TTS - BENGALI
        ----------------------------*/
        const bengaliFile = `bengali_${Date.now()}.mp3`;
        const bengaliAudioPath = path_1.default.join(audioDir, bengaliFile);
        try {
            const bnSpeech = new gtts_1.default(bengaliText, "bn");
            await new Promise((resolve, reject) => {
                bnSpeech.save(bengaliAudioPath, (err) => err ? reject(err) : resolve());
            });
        }
        catch {
            // fallback
            const fallback = new gtts_1.default(bengaliText, "en");
            await new Promise((resolve, reject) => {
                fallback.save(bengaliAudioPath, (err) => err ? reject(err) : resolve());
            });
        }
        /* ---------------------------
                SEND RESULT
        ----------------------------*/
        res.json({
            englishText: text,
            bengaliText,
            uploadedImage: `/api/upload/uploads/${req.file.originalname}`, // <—
            englishAudio: `/api/audio/${englishFile}`,
            bengaliAudio: `/api/audio/${bengaliFile}`,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed processing" });
    }
});
exports.default = router;
