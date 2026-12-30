export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  mobile: string | null;
  is_staff: boolean;
}

export interface Genre {
  id: number;
  title: string;
  slug: string;
  movies_count?: number;
}

export interface CinemaHall {
  id: number;
  name: string;
  rows: number;
  seats_per_row: number;
  capacity: number;
}

export interface ShowTime {
  id: number;
  hall: CinemaHall;
  start_time: string;
  jalali_date: string;
  time_str: string;
  period: string;
  price: number;
  available_seats: number;
}

export interface Movie {
  id: number;
  title: string;
  slug: string;
  image_url: string | null;
  poster_url?: string | null;
  short_description: string;
  director: string;
  duration_minutes: number;
  release_year: number;
  rating: string;
  genres: Genre[];
  is_active?: boolean;
  expire_at: string | null;
  is_expired: boolean;
  showtimes?: ShowTime[];
  showtimes_count?: number;
}

export interface Seat {
  id: number;
  row: string;
  number: number;
  label: string;
  is_vip: boolean;
  extra_charge: number;
  is_booked: boolean;
}

export interface ShowTimeSeatsResponse {
  showtime_id: number;
  movie_title: string;
  hall_name: string;
  rows: number;
  seats_per_row: number;
  base_price: number;
  jalali_date: string;
  time_str: string;
  period: string;
  seats: Seat[];
}

export interface Ticket {
  id: number;
  booking_code: string;
  movie_title: string;
  movie_slug: string;
  hall_name: string;
  seat_label: string;
  is_vip: boolean;
  jalali_date: string;
  time_str: string;
  final_price: number;
  status: "confirmed" | "cancelled";
  status_display: string;
  created_at: string;
}

export interface AdminTicket {
  id: number;
  booking_code: string;
  username: string;
  user_full_name: string;
  movie_title: string;
  hall_name: string;
  seat_label: string;
  is_vip: boolean;
  jalali_date: string;
  time_str: string;
  final_price: number;
  status: "confirmed" | "cancelled";
  status_display: string;
  created_at: string;
}

export interface AdminShowTime {
  id: number;
  movie: number;
  movie_title: string;
  hall: number;
  hall_name: string;
  start_time: string;
  jalali_date: string;
  time_str: string;
  price: number;
  total_seats: number;
  booked_seats: number;
}

export interface AdminUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  mobile: string | null;
  is_staff: boolean;
  is_active: boolean;
  date_joined: string;
  tickets_count: number;
}

export interface AdminStats {
  total_revenue: number;
  confirmed_tickets: number;
  cancelled_tickets: number;
  active_movies: number;
  total_movies: number;
  total_halls: number;
  total_showtimes: number;
  total_users: number;
  occupancy_rate: number;
  revenue_by_movie: {
    id: number;
    title: string;
    tickets_count: number;
    revenue: number;
  }[];
  recent_tickets: AdminTicket[];
}
