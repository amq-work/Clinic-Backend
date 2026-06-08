"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = __importDefault(require("../prisma"));
const router = (0, express_1.Router)();
// Get all available time slots
router.get('/', async (req, res) => {
    try {
        const slots = await prisma_1.default.timeSlot.findMany({
            orderBy: { start_time: 'asc' },
        });
        res.status(200).json(slots);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Admin: Create time slots
router.post('/', async (req, res) => {
    try {
        const { start_time, end_time, availability } = req.body;
        const slot = await prisma_1.default.timeSlot.create({
            data: { start_time, end_time, availability: availability ?? true },
        });
        res.status(201).json(slot);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Admin: Update time slot
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { start_time, end_time, availability } = req.body;
        const slot = await prisma_1.default.timeSlot.update({
            where: { id },
            data: { start_time, end_time, availability },
        });
        res.status(200).json(slot);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Admin: Delete time slot
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await prisma_1.default.timeSlot.delete({ where: { id } });
        res.status(204).send();
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.default = router;
//# sourceMappingURL=timeslots.js.map