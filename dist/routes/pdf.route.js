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
const node_path_1 = __importDefault(require("node:path"));
const pdfkit_1 = __importDefault(require("pdfkit"));
const router = (0, express_1.Router)();
router.use(express_1.default.json({ limit: "5mb" }));
router.get("/pdf-pdfkit", (req, res) => {
    const doc = new pdfkit_1.default({
        size: "A4",
        margins: { top: 20, bottom: 20, left: 20, right: 20 }
    });
    const { top, bottom, left, right } = doc.page.margins;
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'inline; filename="pdfkit-sample.pdf"');
    doc.pipe(res);
    // ---------------------------------------
    //  Add Image Watermark FIRST
    // ---------------------------------------
    const imagePath = node_path_1.default.join(__dirname, "../public/dil-logo.png");
    function addImageWatermark(doc) {
        const centerX = doc.page.width / 2;
        const centerY = doc.page.height / 2;
        doc.opacity(0.15);
        doc.image(imagePath, centerX - 150, centerY - 50, {
            width: 300
        });
        doc.opacity(1);
    }
    addImageWatermark(doc);
    // ---------------------------------------
    // 🖋 Page Border
    // ---------------------------------------
    doc.roundedRect(left, top, pageWidth - left - right, pageHeight - top - bottom, 10).stroke();
    // ---------------------------------------
    //  Title
    // ---------------------------------------
    doc.moveDown();
    doc.fontSize(20).text("Header", { align: "center" });
    doc.moveDown();
    doc.fontSize(12).text("This PDF was created on " + new Date().toLocaleString(), { indent: 20 } // left padding
    );
    doc.moveDown();
    // ---------------------------------------
    //  Table
    // ---------------------------------------
    const tableLeft = doc.page.margins.left;
    const tableTop = 200;
    const itemHeight = 30;
    const col1 = 200;
    const col2 = 100;
    const col3 = 100;
    const items = [
        { name: "Apple", qty: 3, price: 10 },
        { name: "Banana", qty: 5, price: 6 },
        { name: "Orange", qty: 2, price: 12 },
    ];
    function drawRow(y, item) {
        // Borders
        doc.rect(tableLeft + 8, y, col1, itemHeight).stroke();
        doc.rect(tableLeft + 8 + col1, y, col2, itemHeight).stroke();
        doc.rect(tableLeft + 8 + col1 + col2, y, col3, itemHeight).stroke();
        // Text with padding
        doc.fontSize(12).text(item.name, tableLeft + 12, y + 10);
        doc.text(item.qty.toString(), tableLeft + col1 + 12, y + 10);
        doc.text(item.price.toString(), tableLeft + col1 + col2 + 12, y + 10);
    }
    // Header
    drawRow(tableTop, { name: "Item", qty: "Qty", price: "Price" });
    // Table rows
    items.forEach((row, i) => {
        drawRow(tableTop + (i + 1) * itemHeight, row);
    });
    doc.moveDown();
    doc.text("Thank you!", { align: "right" });
    // ---------------------------------------
    // 📌 Text Watermark (optional)
    // ---------------------------------------
    doc.fillColor("#dddddd")
        .fontSize(80)
        .opacity(0.2)
        .rotate(-45, { origin: [300, 400] })
        .text("DIPENDU", 100, 300, {
        width: 400,
        align: "center"
    });
    doc.opacity(1);
    doc.rotate(45); // reset rotation
    // ---------------------------------------
    // 📌 Footer
    // ---------------------------------------
    doc.end();
});
exports.default = router;
