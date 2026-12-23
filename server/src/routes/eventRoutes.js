
import jwt from 'jsonwebtoken';
import { Router } from 'express';
import mongoose from 'mongoose';
import Event from '../models/Event.js';
import {
  validateEvent,
  validateRegistration
} from '../utils/validation.js';

const router = Router();

// Allow only authenticated admins.
const protectAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Admin authentication required.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access required.'
      });
    }

    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({
      message: 'Invalid or expired admin token.'
    });
  }
};

// Allow public access while identifying authenticated admins.
const optionalAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next();
  }

  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Invalid admin authorization.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access required.'
      });
    }

    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({
      message: 'Invalid or expired admin token.'
    });
  }
};

const invalidId = (id) => !mongoose.isObjectIdOrHexString(id);

// Escape special characters in search input.
const escapeRegex = (value) => {
  const specialCharacters = new Set([
    '.', '*', '+', '?', '^', '$', '{', '}',
    '(', ')', '|', '[', ']', '\\'
  ]);

  return [...String(value)]
    .map((character) =>
      specialCharacters.has(character)
        ? `\\${character}`
        : character
    )
    .join('');
};

// GET all events with validated search and filters.
router.get('/', optionalAdmin, async (req, res, next) => {
  try {
    const { search, category, status } = req.query;

    // Validate search input.
    if (
      search !== undefined &&
      (typeof search !== 'string' || search.trim().length > 100)
    ) {
      return res.status(400).json({
        message: 'Search must be a string of maximum 100 characters.'
      });
    }

    const allowedCategories = [
      'Technical',
      'Cultural',
      'Sports',
      'Workshop',
      'Other'
    ];

    const allowedStatuses = [
      'Upcoming',
      'Completed',
      'Cancelled'
    ];

    // Validate category.
    if (
      category !== undefined &&
      (
        typeof category !== 'string' ||
        (category !== 'All' && !allowedCategories.includes(category))
      )
    ) {
      return res.status(400).json({
        message: 'Invalid event category.'
      });
    }

    // Validate status.
    if (
      status !== undefined &&
      (
        typeof status !== 'string' ||
        (status !== 'All' && !allowedStatuses.includes(status))
      )
    ) {
      return res.status(400).json({
        message: 'Invalid event status.'
      });
    }

    const filter = {};

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());

      filter.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { venue: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    const events = await Event.find(filter).sort({
      eventDate: 1,
      createdAt: -1
    });

    // Public visitors receive counts, never student details.
    if (!req.admin) {
      const publicEvents = events.map((event) => {
        const eventData = event.toObject();

        eventData.registrationCount =
          event.registrations?.length ?? 0;

        delete eventData.registrations;

        return eventData;
      });

      return res.json(publicEvents);
    }

    // Admins receive complete registration details.
    return res.json(events);
  } catch (error) {
    next(error);
  }
});

// GET a single event.
router.get('/:id', optionalAdmin, async (req, res, next) => {
  try {
    if (invalidId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid event ID.'
      });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        message: 'Event not found.'
      });
    }

    // Public visitors receive only the registration count.
    if (!req.admin) {
      const eventData = event.toObject();

      eventData.registrationCount =
        event.registrations?.length ?? 0;

      delete eventData.registrations;

      return res.json(eventData);
    }

    // Admins receive complete registration details.
    return res.json(event);
  } catch (error) {
    next(error);
  }
});

// CREATE an event.
router.post('/', protectAdmin, async (req, res, next) => {
  try {
    const result = validateEvent(req.body);

    if (!result.valid) {
      return res.status(400).json({
        message: result.errors.join(' ')
      });
    }

    const event = await Event.create({
      title: req.body.title.trim(),
      description: req.body.description || '',
      category: req.body.category,
      venue: req.body.venue.trim(),
      eventDate: req.body.eventDate,
      status: req.body.status || 'Upcoming'
    });

    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
});

// UPDATE an event.
router.put('/:id', protectAdmin, async (req, res, next) => {
  try {
    if (invalidId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid event ID.'
      });
    }

    const result = validateEvent(req.body);

    if (!result.valid) {
      return res.status(400).json({
        message: result.errors.join(' ')
      });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title.trim(),
        description: req.body.description || '',
        category: req.body.category,
        venue: req.body.venue.trim(),
        eventDate: req.body.eventDate,
        status: req.body.status || 'Upcoming'
      },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        message: 'Event not found.'
      });
    }

    res.json(event);
  } catch (error) {
    next(error);
  }
});

// DELETE an entire event.
router.delete('/:id', protectAdmin, async (req, res, next) => {
  try {
    if (invalidId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid event ID.'
      });
    }

    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({
        message: 'Event not found.'
      });
    }

    res.json({
      message: 'Event deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
});

// REGISTER a student for an event.
router.post('/:id/register', async (req, res, next) => {
  try {
    if (invalidId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid event ID.'
      });
    }

    const result = validateRegistration(req.body);

    if (!result.valid) {
      return res.status(400).json({
        message: result.errors.join(' ')
      });
    }

    const email = req.body.email.trim().toLowerCase();
    const name = req.body.name.trim();

    // Atomically register only if this email is not already registered.
    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.id,
        'registrations.email': { $ne: email }
      },
      {
        $push: {
          registrations: { name, email }
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!event) {
      const eventExists = await Event.exists({
        _id: req.params.id
      });

      if (!eventExists) {
        return res.status(404).json({
          message: 'Event not found.'
        });
      }

      return res.status(409).json({
        message: 'This email is already registered for the event.'
      });
    }

    // Do not expose student registration details in the public response.
    return res.status(201).json({
      message: 'Student registered successfully.'
    });
  } catch (error) {
    next(error);
  }
});

// DELETE one student's registration without deleting the event.
router.delete(
  '/:id/registrations/:registrationId',
  protectAdmin,
  async (req, res, next) => {
    try {
      const { id, registrationId } = req.params;

      if (invalidId(id) || invalidId(registrationId)) {
        return res.status(400).json({
          message: 'Invalid event or registration ID.'
        });
      }

      const event = await Event.findById(id);

      if (!event) {
        return res.status(404).json({
          message: 'Event not found.'
        });
      }

      const registration = event.registrations.id(registrationId);

      if (!registration) {
        return res.status(404).json({
          message: 'Student registration not found.'
        });
      }

      registration.deleteOne();

      await event.save();

      res.json({
        message: 'Student registration deleted successfully.',
        event
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
