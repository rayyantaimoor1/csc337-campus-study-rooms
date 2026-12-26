import { render, screen } from '@testing-library/react';
import type { StudyRoom } from '@/lib/types';
import { ResourceCard } from './ResourceCard';

const room: StudyRoom = {
  id: 'lib-101', name: 'LIB 101', building: 'Library', floor: 'Ground floor', capacity: 4,
  amenities: ['Whiteboard'], description: '', available: true, openFrom: '08:00', openTo: '20:00',
};

test('the resource card shows whether the room is available and links to it', () => {
  const { rerender } = render(<ResourceCard room={room} />);
  expect(screen.getByText('Available to book')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'LIB 101' })).toHaveAttribute('href', '/resources/lib-101');

  rerender(<ResourceCard room={{ ...room, available: false }} />);
  expect(screen.getByText('Closed for maintenance')).toBeInTheDocument();
  expect(screen.queryByText('Available to book')).not.toBeInTheDocument();
});
