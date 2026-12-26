import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useMyBookings } from '@/hooks/useBookings';
import type { StudyRoom } from '@/lib/types';
import { BookingForm } from './BookingForm';
import { BookingList } from './BookingList';

const rooms: StudyRoom[] = [{
  id: 'lib-101', name: 'LIB 101', building: 'Library', floor: 'Ground floor', capacity: 4,
  amenities: [], description: '', available: true, openFrom: '08:00', openTo: '20:00',
}];

function FormAndList() {
  const { data } = useMyBookings();
  return <><BookingForm rooms={rooms} />{data && <BookingList bookings={data} />}</>;
}

const renderWithClient = (ui: React.ReactNode) =>
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider>);

const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body }) as Response;

const fetchMock = jest.fn();
beforeEach(() => { global.fetch = fetchMock; });
afterEach(() => fetchMock.mockReset());

test('the booking form shows a validation message for each empty input and sends nothing', async () => {
  renderWithClient(<BookingForm rooms={rooms} />);
  await userEvent.click(screen.getByRole('button', { name: 'Book room' }));

  expect(screen.getByText('Choose a room.')).toBeInTheDocument();
  expect(screen.getByText('Choose a date.')).toBeInTheDocument();
  expect(screen.getByText('Choose a start time.')).toBeInTheDocument();
  expect(screen.getByText('Choose an end time.')).toBeInTheDocument();
  expect(screen.getByLabelText('Purpose')).toHaveAccessibleDescription(/say what the booking is for/i);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('a booking appears at once, then is rolled back with the API message on a 409', async () => {
  const message = 'LIB 101 is already booked from 10:00 to 11:00 on 2099-01-10. Choose a different time or room.';
  let answerPost!: (response: Response) => void;
  fetchMock.mockImplementation((_url, init) =>
    init?.method === 'POST'
      ? new Promise((resolve) => { answerPost = resolve; })
      : Promise.resolve(reply(200, { data: [] })));

  renderWithClient(<FormAndList />);
  await screen.findByText(/you have no bookings yet/i);

  await userEvent.selectOptions(screen.getByLabelText('Room'), 'lib-101');
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2099-01-10' } });
  await userEvent.selectOptions(screen.getByLabelText('Start time'), '10:00');
  await userEvent.selectOptions(screen.getByLabelText('End time'), '11:00');
  await userEvent.type(screen.getByLabelText('Purpose'), 'FYP meeting');
  await userEvent.click(screen.getByRole('button', { name: 'Book room' }));

  expect(await screen.findByText('Saving…')).toBeInTheDocument();
  expect(screen.getByRole('listitem')).toHaveTextContent('FYP meeting');

  answerPost(reply(409, { error: { code: 'SLOT_OVERLAP', message } }));

  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  await waitFor(() => expect(screen.queryByRole('listitem')).not.toBeInTheDocument());
  expect(screen.getByLabelText('Purpose')).toHaveValue('FYP meeting');
});
