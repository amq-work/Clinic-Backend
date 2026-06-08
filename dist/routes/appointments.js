"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = __importDefault(require("../prisma"));
const router = (0, express_1.Router)();
const appointmentSchema = zod_1.z.object({
    patient_name: zod_1.z.string().min(1, 'Name is required'),
    phone: zod_1.z.string().min(1, 'Phone is required'),
    email: zod_1.z.string().email().optional().or(zod_1.z.literal('')),
    service: zod_1.z.string().min(1, 'Service is required'),
    appointment_date: zod_1.z.string(), // ISO string date
    slot_id: zod_1.z.string().uuid('Invalid slot ID'),
    notes: zod_1.z.string().optional(),
});
// Public: Create an appointment
router.post('/', async (req, res) => {
    try {
        const data = appointmentSchema.parse(req.body);
        // Ensure slot is available
        const slot = await prisma_1.default.timeSlot.findUnique({ where: { id: data.slot_id } });
        if (!slot || !slot.availability) {
            return res.status(400).json({ error: 'Selected time slot is not available' });
        }
        // Create appointment and mark slot as unavailable
        const appointment = await prisma_1.default.$transaction(async (tx) => {
            const newAppointment = await tx.appointment.create({
                data: {
                    patient_name: data.patient_name,
                    phone: data.phone,
                    email: data.email || null,
                    service: data.service,
                    appointment_date: new Date(data.appointment_date),
                    slot_id: data.slot_id,
                    notes: data.notes || null,
                    status: 'Pending',
                },
            });
            await tx.timeSlot.update({
                where: { id: data.slot_id },
                data: { availability: false },
            });
            return newAppointment;
        });
        res.status(201).json(appointment);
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
// Admin: Get all appointments
router.get('/', async (req, res) => {
    try {
        const appointments = await prisma_1.default.appointment.findMany({
            include: { time_slot: true },
            orderBy: { appointment_date: 'asc' },
        });
        res.status(200).json(appointments);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Admin: Update appointment status (Confirm, Complete, Cancel)
router.patch('/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // 'Confirmed', 'Completed', 'Cancelled'
        const appointment = await prisma_1.default.$transaction(async (tx) => {
            const updated = await tx.appointment.update({
                where: { id },
                data: { status },
            });
            // If cancelled, make the slot available again
            if (status === 'Cancelled') {
                await tx.timeSlot.update({
                    where: { id: updated.slot_id },
                    data: { availability: true },
                });
            }
            return updated;
        });
        res.status(200).json(appointment);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.default = router;
//# sourceMappingURL=appointments.js.map