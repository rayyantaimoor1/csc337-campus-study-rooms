export type Role = 'student' | 'staff';

/** Variant 2, model A. */
export type StudyRoom = {
  id: string;
  name: string;
  building: string;
  floor: string;
  capacity: number;
  amenities: string[];
  description: string;
  available: boolean;
  openFrom: string;
  openTo: string;
};

export type BookingStatus = 'pending' | 'confirmed' | 'completed';

/** Variant 2, model B. Dates and times are campus local time. */
export type Booking = {
  id: string;
  resourceId: string;
  resourceName: string;
  userName: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  status: BookingStatus;
};

export type BookingInput = Pick<Booking, 'resourceId' | 'date' | 'startTime' | 'endTime' | 'purpose'>;

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };

export type ApiErrorBody = {
  error: { code: string; message: string; details?: Partial<Record<keyof BookingInput, string>> };
};
