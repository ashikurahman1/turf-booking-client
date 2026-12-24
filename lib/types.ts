// Shared types that mirror the API responses.
export type Role = "USER" | "OWNER" | "ADMIN";

export type User = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  isBlocked?: boolean;
  createdAt?: string;
};

export type Category = {
  id: string;
  name: string;
  _count?: { turfs: number };
};

export type Review = {
  id: string;
  turfId: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
  user?: { name: string; image?: string | null };
  turf?: { name: string };
};

export type Turf = {
  id: string;
  name: string;
  description: string;
  location: string;
  pricePerHour: number;
  image?: string | null;
  isActive: boolean;
  ownerId: string;
  categoryId: string;
  owner?: { name: string; email?: string };
  category?: { id?: string; name: string };
  reviews?: Review[];
  avgRating?: number;
  reviewCount?: number;
  taken?: number[]; // hours already booked, only when the list was asked for a date
  createdAt: string;
};

export type BookingStatus = "PENDING" | "PAID" | "APPROVED" | "COMPLETED" | "CANCELLED";

export type Booking = {
  id: string;
  turfId: string;
  userId: string;
  date: string;
  slotHour: number;
  amount: number;
  status: BookingStatus;
  turf?: { name: string; location?: string; image?: string | null };
  user?: { name: string; email: string };
  payment?: { status: string } | null;
  holdUntil?: string | null; // when an unpaid booking loses its hour
  createdAt: string;
};

export type Paginated<T> = {
  items: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};
