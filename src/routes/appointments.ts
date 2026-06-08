import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import prisma from '../prisma';

const router = Router();

const appointmentSchema = z.object({
  patient_name: z.string().min(1, 'Name is required'),
  phone: z.string().min(1, 'Phone is required'),
  email: z.string().email().optional().or(z.literal('')),
  service: z.string().min(1, 'Service is required'),
  appointment_date: z.string(), // ISO string date
  slot_id: z.string().uuid('Invalid slot ID'),
  notes: z.string().optional(),
});

// Public: Create an appointment
router.post('/', async (req, res) => {
  try {
    const data = appointmentSchema.parse(req.body);

    // Ensure slot is available
    const slot = await prisma.timeSlot.findUnique({ where: { id: data.slot_id } });
    if (!slot || !slot.availability) {
      return res.status(400).json({ error: 'Selected time slot is not available' });
    }

    // Create appointment and mark slot as unavailable
    const appointment = await prisma.$transaction(async (tx: any) => {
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

    const io = req.app.get('io');
    if (io) {
      io.emit('new_appointment', appointment);
    }

    res.status(201).json(appointment);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// Admin: Get all appointments
router.get('/', async (req, res) => {
  try {
    const appointments = await prisma.appointment.findMany({
      include: { time_slot: true },
      orderBy: { appointment_date: 'asc' },
    });
    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Update appointment status (Confirm, Complete, Cancel)
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'Confirmed', 'Completed', 'Cancelled'

    const appointment = await prisma.$transaction(async (tx: any) => {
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
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
