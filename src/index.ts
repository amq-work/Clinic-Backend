import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const server = createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.set('io', io);

io.on('connection', (socket) => {
  console.log('Admin client connected to Socket.IO');
  socket.on('disconnect', () => {
    console.log('Admin client disconnected');
  });
});

app.use(cors());
app.use(express.json());

// Basic health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Clinic API is running' });
});

import appointmentsRouter from './routes/appointments';
import timeslotsRouter from './routes/timeslots';
import inquiriesRouter from './routes/inquiries';

app.use('/api/appointments', appointmentsRouter);
app.use('/api/timeslots', timeslotsRouter);
app.use('/api/inquiries', inquiriesRouter);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
