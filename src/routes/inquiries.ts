import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import prisma from '../prisma';

const router = Router();

const inquirySchema = z.object({
  patient_name: z.string().min(1, 'Name is required'),
  contact: z.string().min(1, 'Contact info is required'),
  message: z.string().min(1, 'Message is required'),
});

// Create a new inquiry (Public)
router.post('/', async (req, res) => {
  try {
    const data = inquirySchema.parse(req.body);
    const inquiry = await prisma.inquiry.create({
      data,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('new_inquiry', inquiry);
    }

    res.status(201).json(inquiry);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// Get all inquiries (Admin)
router.get('/', async (req, res) => {
  try {
    const inquiries = await prisma.inquiry.findMany({
      orderBy: { created_at: 'desc' },
    });
    res.status(200).json(inquiries);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mark inquiry as read (Admin)
router.patch('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    const inquiry = await prisma.inquiry.update({
      where: { id },
      data: { status: 'Read' },
    });
    res.status(200).json(inquiry);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete inquiry (Admin)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.inquiry.delete({
      where: { id },
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
