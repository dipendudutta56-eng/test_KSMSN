"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../db");
const router = (0, express_1.Router)();
router.get("/holidays", async (req, res) => {
    try {
        const result = await db_1.pool.query(`
      SELECT 
        "Date" ::date AS date,
        title
      FROM "tbl_holiday"
    `);
        res.json(result.rows);
    }
    catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});
exports.default = router;
