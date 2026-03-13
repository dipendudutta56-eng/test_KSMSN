"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const email_route_1 = __importDefault(require("./routes/email.route"));
const upload_route_1 = __importDefault(require("./routes/upload.route"));
const pdf_route_1 = __importDefault(require("./routes/pdf.route"));
const login_route_1 = __importDefault(require("./routes/login.route"));
const text_to_audio_route_1 = __importDefault(require("./routes/text-to-audio.route"));
const holidays_route_1 = __importDefault(require("./routes/holidays.route"));
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
app.use(express_1.default.json({ limit: "100mb" }));
app.use(express_1.default.urlencoded({ extended: true, limit: "100mb" }));
app.use((0, cors_1.default)());
// ✅ FIX: Serve audio files so React can play them
app.use("/audio", express_1.default.static("audio"));
// routes
app.use("/api", email_route_1.default);
app.use("/api", upload_route_1.default);
app.use("/api", pdf_route_1.default);
app.use("/api", login_route_1.default);
app.use("/api", text_to_audio_route_1.default);
app.use("/api", holidays_route_1.default);
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
