
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateEvent,
  validateRegistration
} from '../src/utils/validation.js';

const validEvent = {
  title: 'Tech Fest',
  venue: 'Main Auditorium',
  category: 'Technical',
  eventDate: '2027-02-10'
};

// Get dates relative to today's date in India.
// This keeps the tests valid when the calendar date changes.
function getDateOffset(days) {
  const todayParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());

  const todayValues = {};

  for (const part of todayParts) {
    todayValues[part.type] = Number(part.value);
  }

  const date = new Date(Date.UTC(
    todayValues.year,
    todayValues.month - 1,
    todayValues.day + days
  ));

  return date.toISOString().slice(0, 10);
}

test('accepts a valid event', () => {
  assert.equal(validateEvent(validEvent).valid, true);
});

test('rejects missing title and venue', () => {
  const result = validateEvent({
    ...validEvent,
    title: ' ',
    venue: ''
  });

  assert.ok(result.errors.some((message) => message.includes('title')));
  assert.ok(result.errors.some((message) => message.includes('Venue')));
});

test('rejects unsupported category', () => {
  assert.equal(
    validateEvent({ ...validEvent, category: 'Unknown' }).valid,
    false
  );
});

test('rejects impossible calendar date', () => {
  assert.equal(
    validateEvent({ ...validEvent, eventDate: '2027-02-30' }).valid,
    false
  );
});

test('handles null event input', () => {
  assert.equal(validateEvent(null).valid, false);
});

// Event date and status consistency tests

test('rejects a past event with Upcoming status', () => {
  const result = validateEvent({
    ...validEvent,
    eventDate: getDateOffset(-1),
    status: 'Upcoming'
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.some((message) => message.includes('Past events')));
});

test('accepts a past event with Completed status', () => {
  assert.equal(
    validateEvent({
      ...validEvent,
      eventDate: getDateOffset(-1),
      status: 'Completed'
    }).valid,
    true
  );
});

test('accepts a past event with Cancelled status', () => {
  assert.equal(
    validateEvent({
      ...validEvent,
      eventDate: getDateOffset(-1),
      status: 'Cancelled'
    }).valid,
    true
  );
});

test('accepts a future event with Completed status', () => {
  assert.equal(
    validateEvent({
      ...validEvent,
      eventDate: getDateOffset(1),
      status: 'Completed'
    }).valid,
    true
  );
});
test('accepts a future event with Upcoming status', () => {
  assert.equal(
    validateEvent({
      ...validEvent,
      eventDate: getDateOffset(1),
      status: 'Upcoming'
    }).valid,
    true
  );
});

test('accepts a future event with Cancelled status', () => {
  assert.equal(
    validateEvent({
      ...validEvent,
      eventDate: getDateOffset(1),
      status: 'Cancelled'
    }).valid,
    true
  );
});

test('accepts a current-day event with Upcoming status', () => {
  assert.equal(
    validateEvent({
      ...validEvent,
      eventDate: getDateOffset(0),
      status: 'Upcoming'
    }).valid,
    true
  );
});

test('accepts a current-day event with Completed status', () => {
  assert.equal(
    validateEvent({
      ...validEvent,
      eventDate: getDateOffset(0),
      status: 'Completed'
    }).valid,
    true
  );
});

// Registration tests

test('accepts valid registration', () => {
  assert.equal(
    validateRegistration({
      name: 'Asha',
      email: 'asha@example.com'
    }).valid,
    true
  );
});

test('rejects invalid registration email', () => {
  assert.equal(
    validateRegistration({
      name: 'Asha',
      email: 'not-an-email'
    }).valid,
    false
  );
});

test('rejects whitespace-only student name', () => {
  assert.equal(
    validateRegistration({
      name: '   ',
      email: 'asha@example.com'
    }).valid,
    false
  );
});

test('rejects whitespace-only email', () => {
  assert.equal(
    validateRegistration({
      name: 'Asha',
      email: '   '
    }).valid,
    false
  );
});

test('accepts an email of exactly 120 characters', () => {
  const email = `${'a'.repeat(108)}@example.com`;

  assert.equal(email.length, 120);
  assert.equal(
    validateRegistration({ name: 'Asha', email }).valid,
    true
  );
});

test('rejects an email longer than 120 characters', () => {
  const email = `${'a'.repeat(109)}@example.com`;

  assert.equal(email.length, 121);
  assert.equal(
    validateRegistration({ name: 'Asha', email }).valid,
    false
  );
});

test('accepts uppercase email addresses', () => {
  assert.equal(
    validateRegistration({
      name: 'Asha',
      email: 'ASHA@EXAMPLE.COM'
    }).valid,
    true
  );
});
