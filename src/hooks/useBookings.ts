'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { FieldErrors } from '@/lib/booking-form';
import type { ApiErrorBody, Booking, BookingInput, StudyRoom } from '@/lib/types';

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly details: FieldErrors = {}) {
    super(message);
  }
}

/** `saving` marks a row that is shown before the API has accepted it. */
export type ListedBooking = Booking & { saving?: boolean };

const BOOKINGS_KEY = ['bookings', 'mine'];

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (body as ApiErrorBody | null)?.error;
    throw new ApiError(error?.message ?? 'Something went wrong. Try again.', response.status, error?.details);
  }
  return body.data;
}

export const useMyBookings = () =>
  useQuery({ queryKey: BOOKINGS_KEY, queryFn: () => request<ListedBooking[]>('/api/bookings') });

export const useRooms = () =>
  useQuery({ queryKey: ['rooms'], queryFn: () => request<StudyRoom[]>('/api/resources') });

export function useCreateBooking(rooms: StudyRoom[]) {
  const queryClient = useQueryClient();
  const updateList = (change: (list: ListedBooking[]) => ListedBooking[]) =>
    queryClient.setQueryData<ListedBooking[]>(BOOKINGS_KEY, (list) => change(list ?? []));

  return useMutation<Booking, ApiError, BookingInput, { temporaryId: string }>({
    mutationFn: (input) =>
      request<Booking>('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(input),
      }),
    onMutate: async (input) => {
      // A refetch already in flight would overwrite the optimistic row.
      await queryClient.cancelQueries({ queryKey: BOOKINGS_KEY });
      const temporaryId = `saving-${Date.now()}`;
      updateList((list) => [
        {
          ...input,
          id: temporaryId,
          resourceName: rooms.find((room) => room.id === input.resourceId)?.name ?? input.resourceId,
          userName: '',
          status: 'pending',
          saving: true,
        },
        ...list,
      ]);
      return { temporaryId };
    },
    onSuccess: (saved, _input, { temporaryId }) =>
      updateList((list) => list.map((booking) => (booking.id === temporaryId ? saved : booking))),
    onError: (_error, _input, context) =>
      updateList((list) => list.filter((booking) => booking.id !== context?.temporaryId)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: BOOKINGS_KEY }),
  });
}
