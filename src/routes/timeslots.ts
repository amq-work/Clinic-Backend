import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import prisma from '../prisma';

const router = Router();

// Get all available time slots
router.get('/', async (req, res) => {
  try {
    const slots = await prisma.timeSlot.findMany({
      orderBy: { start_time: 'asc' },
    });
    res.status(200).json(slots);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Create time slots
router.post('/', async (req, res) => {
  try {
    const { start_time, end_time, availability } = req.body;
    const slot = await prisma.timeSlot.create({
      data: { start_time, end_time, availability: availability ?? true },
    });
    res.status(201).json(slot);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Update time slot
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { start_time, end_time, availability } = req.body;
    const slot = await prisma.timeSlot.update({
      where: { id },
      data: { start_time, end_time, availability },
    });
    res.status(200).json(slot);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Delete time slot
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.timeSlot.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
