"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = __importDefault(require("../prisma"));
const router = (0, express_1.Router)();
const inquirySchema = zod_1.z.object({
    patient_name: zod_1.z.string().min(1, 'Name is required'),
    contact: zod_1.z.string().min(1, 'Contact info is required'),
    message: zod_1.z.string().min(1, 'Message is required'),
});
// Create a new inquiry (Public)
router.post('/', async (req, res) => {
    try {
        const data = inquirySchema.parse(req.body);
        const inquiry = await prisma_1.default.inquiry.create({
            data,
        });
        res.status(201).json(inquiry);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: error.issues });
        }
        else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});
// Get all inquiries (Admin)
router.get('/', async (req, res) => {
    try {
        const inquiries = await prisma_1.default.inquiry.findMany({
            orderBy: { created_at: 'desc' },
        });
        res.status(200).json(inquiries);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Mark inquiry as read (Admin)
router.patch('/:id/read', async (req, res) => {
    try {
        const { id } = req.params;
        const inquiry = await prisma_1.default.inquiry.update({
            where: { id },
            data: { status: 'Read' },
        });
        res.status(200).json(inquiry);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Delete inquiry (Admin)
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await prisma_1.default.inquiry.delete({
            where: { id },
        });
        res.status(204).send();
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.default = router;
//# sourceMappingURL=inquiries.js.map