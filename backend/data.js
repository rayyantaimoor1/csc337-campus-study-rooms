import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const hash = (password, salt = randomBytes(16)) => ({ salt, key: scryptSync(password, salt, 32) });

export const passwordMatches = (password, { salt, key }) =>
  timingSafeEqual(scryptSync(password, salt, 32), key);

// Test accounts given in the exam paper.
export const users = [
  { id: 'u1', username: 'student1', name: 'Student One', role: 'student', password: hash('pass1234') },
  { id: 'u2', username: 'staff1', name: 'Staff One', role: 'staff', password: hash('pass1234') },
];

const room = (id, name, building, floor, capacity, amenities, description, available = true) => ({
  id, name, building, floor, capacity, amenities, description, available,
  openFrom: '08:00', openTo: '20:00',
});

export const resources = [
  room('lib-101', 'LIB 101', 'Library', 'Ground floor', 4, ['Whiteboard', 'Power sockets'], 'Small group room beside the issue desk. Good for quick project meetings.'),
  room('lib-102', 'LIB 102', 'Library', 'Ground floor', 6, ['Display screen', 'Whiteboard'], 'Six seats around one table, with a wall screen for sharing a laptop.'),
  room('lib-201', 'LIB 201', 'Library', 'First floor', 2, ['Power sockets'], 'Quiet two-person room on the silent floor.'),
  room('lib-202', 'LIB 202', 'Library', 'First floor', 8, ['Projector', 'Whiteboard', 'Power sockets'], 'The largest library room. Suits a full FYP group and a supervisor.'),
  room('lib-203', 'LIB 203', 'Library', 'First floor', 4, ['Whiteboard'], 'Corner room overlooking the main lawn.', false),
  room('cs-11', 'CS 11', 'Computer Science block', 'Ground floor', 6, ['Display screen', 'Power sockets'], 'Next to the programming labs, with sockets at every seat.'),
  room('cs-12', 'CS 12', 'Computer Science block', 'Ground floor', 4, ['Whiteboard', 'Power sockets'], 'Popular for pair programming and lab preparation.'),
  room('cs-24', 'CS 24', 'Computer Science block', 'Second floor', 10, ['Projector', 'Whiteboard', 'Video calling'], 'Seminar-style room with a camera for remote presentations.'),
  room('cs-25', 'CS 25', 'Computer Science block', 'Second floor', 5, ['Display screen'], 'Mid-size room near the faculty offices.'),
  room('ee-07', 'EE 07', 'Electrical Engineering block', 'Ground floor', 6, ['Whiteboard', 'Power sockets'], 'Close to the hardware lab, with a wide work table.'),
  room('ee-15', 'EE 15', 'Electrical Engineering block', 'First floor', 4, ['Display screen', 'Whiteboard'], 'Bright room with a wall screen and a full-width whiteboard.'),
  room('sc-01', 'SC 01', 'Student centre', 'Ground floor', 12, ['Projector', 'Video calling'], 'For society meetings and larger study circles.'),
  room('sc-02', 'SC 02', 'Student centre', 'Ground floor', 3, ['Power sockets'], 'Compact room near the cafeteria.', false),
  room('sc-03', 'SC 03', 'Student centre', 'First floor', 6, ['Whiteboard', 'Display screen'], 'Upstairs, away from the noise of the main hall.'),
];

// Held in memory: restarting the API resets the bookings.
export const bookings = [];
