"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("../db");
const email_service_1 = require("../email.service");
const router = (0, express_1.Router)();
const normalizeEmail = (email) => email.trim().toLowerCase();
/* ------------------------------
   REGISTER
--------------------------------*/
router.post("/register", async (req, res) => {
    try {
        let { username, password, name, contactno, address } = req.body;
        username = normalizeEmail(username);
        password = password.trim();
        const exists = await db_1.pool.query(`SELECT 1 FROM "tbl_UserMaster" WHERE LOWER(username) = $1`, [username]);
        if (exists.rows.length > 0) {
            return res.status(400).json({ message: "User already exists" });
        }
        const hash = await bcryptjs_1.default.hash(password, 10);
        await db_1.pool.query(`INSERT INTO "tbl_UserMaster"
       (username, password, name, contactno, address)
       VALUES ($1,$2,$3,$4,$5)`, [username, hash, name, contactno, address]);
        await (0, email_service_1.sendMail)(username, "Registration Successful", `<h3>Welcome ${name}</h3><p>Your account is ready.</p>`);
        res.json({ message: "Registered successfully" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});
/* ------------------------------
   LOGIN
--------------------------------*/
router.post("/login", async (req, res) => {
    try {
        let { username, password } = req.body;
        username = normalizeEmail(username);
        password = password.trim();
        const result = await db_1.pool.query(`SELECT id, username, password, name
       FROM "tbl_UserMaster"
       WHERE LOWER(username) = $1`, [username]);
        if (result.rows.length === 0) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        const user = result.rows[0];
        const match = await bcryptjs_1.default.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "7d" });
        res.json({
            token,
            user: { id: user.id, username: user.username, name: user.name }
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});
/* ------------------------------
   FORGOT PASSWORD
--------------------------------*/
router.post("/forgot-password", async (req, res) => {
    try {
        const username = normalizeEmail(req.body.username);
        const user = await db_1.pool.query(`SELECT id FROM "tbl_UserMaster" WHERE LOWER(username) = $1`, [username]);
        if (user.rows.length === 0) {
            return res.json({ message: "If email exists, reset link sent" });
        }
        const token = jsonwebtoken_1.default.sign({ username }, process.env.RESET_SECRET, { expiresIn: "15m" });
        const link = `http://localhost:3000/reset-password?token=${token}`;
        await (0, email_service_1.sendMail)(username, "Password Reset", `<p>Click below to reset password:</p>
       <a href="${link}">Reset Password</a>`);
        res.json({ message: "Reset link sent to email" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});
/* ------------------------------
   RESET PASSWORD
--------------------------------*/
router.post("/reset-password", async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        const decoded = jsonwebtoken_1.default.verify(token, process.env.RESET_SECRET);
        const hash = await bcryptjs_1.default.hash(newPassword.trim(), 10);
        await db_1.pool.query(`UPDATE "tbl_UserMaster"
       SET password = $1
       WHERE LOWER(username) = $2`, [hash, decoded.username]);
        res.json({ message: "Password updated successfully" });
    }
    catch (err) {
        res.status(400).json({ message: "Invalid or expired token" });
    }
});
exports.default = router;
