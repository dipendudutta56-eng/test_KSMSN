"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const email_service_1 = require("../email.service");
const router = (0, express_1.Router)();
router.post("/send-email", async (req, res) => {
    try {
        const { to, subject, html } = req.body;
        await (0, email_service_1.sendMail)(to, subject, html);
        res.json({ message: "Email sent successfully" });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Email sending failed" });
    }
});
exports.default = router;
