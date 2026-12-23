
const categories = ['Technical', 'Cultural', 'Sports', 'Workshop', 'Other'];
const statuses = ['Upcoming', 'Completed', 'Cancelled'];

export function validateEvent(input) {
  const errors = [];

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, errors: ['Please provide event details.'] };
  }

  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const venue = typeof input.venue === 'string' ? input.venue.trim() : '';
  const category = input.category;
  const eventDate = typeof input.eventDate === 'string' ? input.eventDate : '';

  if (!title) errors.push('Event title is required.');
  if (title.length > 100) {
    errors.push('Event title must be 100 characters or fewer.');
  }

  if (!venue) errors.push('Venue is required.');
  if (venue.length > 120) {
    errors.push('Venue must be 120 characters or fewer.');
  }

  if (!categories.includes(category)) {
    errors.push('Please select a valid category.');
  }

  // Validate date without converting local time to UTC.
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(eventDate);
  let validEventDate = false;

  if (dateMatch) {
    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);

    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month - 1, day);

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      errors.push('Please enter a valid event date.');
    } else {
      validEventDate = true;
    }
  } else {
    errors.push('Please enter a valid event date.');
  }

  const eventStatus = input.status ?? 'Upcoming';

  if (input.status !== undefined && !statuses.includes(input.status)) {
    errors.push('Please select a valid event status.');
  }

  // Ensure event date and status are consistent.
  if (validEventDate && statuses.includes(eventStatus)) {
    const todayParts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());

    const todayValues = {};

    for (const part of todayParts) {
      todayValues[part.type] = part.value;
    }

    const today = `${todayValues.year}-${todayValues.month}-${todayValues.day}`;

    if (eventStatus === 'Upcoming' && eventDate < today) {
      errors.push(
        'Past events cannot have Upcoming status. Please select Completed or Cancelled.'
      );
    }
  }

  if (
    input.description !== undefined &&
    (typeof input.description !== 'string' || input.description.length > 1000)
  ) {
    errors.push('Description must be 1000 characters or fewer.');
  }

  return { valid: errors.length === 0, errors };
}

export function validateRegistration(input) {
  const errors = [];

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {
      valid: false,
      errors: ['Please provide registration details.']
    };
  }

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string'
    ? input.email.trim().toLowerCase()
    : '';

  if (!name) errors.push('Student name is required.');

  if (name.length > 80) {
    errors.push('Student name must be 80 characters or fewer.');
  }

  if (email.length > 120) {
    errors.push('Email address must be 120 characters or fewer.');
  }

  const emailPattern = /^[a-zA-Z0-9_%+-]+(?:\.[a-zA-Z0-9_%+-]+)*@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;

  if (!emailPattern.test(email)) {
    errors.push('Please enter a valid email address.');
  }

  return { valid: errors.length === 0, errors };
}
