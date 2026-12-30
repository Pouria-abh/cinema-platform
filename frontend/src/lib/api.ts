import {
  AdminShowTime,
  AdminStats,
  AdminTicket,
  AdminUser,
  CinemaHall,
  Genre,
  Movie,
  ShowTimeSeatsResponse,
  Ticket,
  User,
} from "@/types/cinema";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

const ACCESS_KEY = "cinema_v2_access";
const REFRESH_KEY = "cinema_v2_refresh";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_KEY);
}

export function setTokens(access: string, refresh: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

async function tryRefreshToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const refresh = localStorage.getItem(REFRESH_KEY);
  if (!refresh) return null;

  try {
    const res = await fetch(`${API_BASE}/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) {
      clearTokens();
      return null;
    }
    const data = await res.json();
    if (data.access) {
      localStorage.setItem(ACCESS_KEY, data.access);
      if (data.refresh) localStorage.setItem(REFRESH_KEY, data.refresh);
      return data.access;
    }
  } catch {
    return null;
  }
  return null;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (res.status === 401 && retry && token) {
    const newAccess = await tryRefreshToken();
    if (newAccess) {
      return request<T>(endpoint, options, false);
    }
  }

  if (res.status === 204) {
    return {} as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data.detail ||
      (typeof data === "object"
        ? Object.values(data).flat().join(" ")
        : "خطا در برقراری ارتباط با سرور");
    throw new Error(message || "خطای نامشخص");
  }
  return data as T;
}

export const api = {
  login: (username: string, password: string) =>
    request<{ user: User; access: string; refresh: string }>("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  register: (payload: {
    username: string;
    first_name?: string;
    last_name?: string;
    mobile?: string;
    password: string;
    password_confirm: string;
  }) =>
    request<{ message: string; user: User; access: string; refresh: string }>(
      "/auth/register/",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
  me: () => request<User>("/auth/me/"),

  getGenres: () => request<Genre[]>("/genres/"),
  getMovies: (params?: { genre?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.genre) query.set("genre", params.genre);
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return request<Movie[]>(`/movies/${qs ? `?${qs}` : ""}`);
  },
  getMovieDetail: (slug: string) =>
    request<Movie>(`/movies/${encodeURIComponent(slug)}/`),
  getShowtimeSeats: (showtimeId: number) =>
    request<ShowTimeSeatsResponse>(`/showtimes/${showtimeId}/seats/`),
  bookTickets: (showtime_id: number, seat_ids: number[]) =>
    request<{ message: string; tickets: Ticket[] }>("/tickets/book/", {
      method: "POST",
      body: JSON.stringify({ showtime_id, seat_ids }),
    }),
  getMyTickets: () => request<Ticket[]>("/tickets/my/"),
  cancelTicket: (ticketId: number) =>
    request<{ message: string }>(`/tickets/${ticketId}/cancel/`, {
      method: "POST",
    }),

  admin: {
    getStats: () => request<AdminStats>("/admin/stats/"),
    getGenres: () => request<Genre[]>("/admin/genres/"),
    createGenre: (payload: { title: string; slug?: string }) =>
      request<Genre>("/admin/genres/", { method: "POST", body: JSON.stringify(payload) }),
    deleteGenre: (id: number) =>
      request<void>(`/admin/genres/${id}/`, { method: "DELETE" }),

    getMovies: () => request<Movie[]>("/admin/movies/"),
    createMovie: (payload: Record<string, unknown>) =>
      request<Movie>("/admin/movies/", { method: "POST", body: JSON.stringify(payload) }),
    updateMovie: (id: number, payload: Record<string, unknown>) =>
      request<Movie>(`/admin/movies/${id}/`, { method: "PATCH", body: JSON.stringify(payload) }),
    deleteMovie: (id: number) =>
      request<void>(`/admin/movies/${id}/`, { method: "DELETE" }),

    getHalls: () => request<CinemaHall[]>("/admin/halls/"),
    createHall: (payload: { name: string; rows: number; seats_per_row: number }) =>
      request<CinemaHall>("/admin/halls/", { method: "POST", body: JSON.stringify(payload) }),
    deleteHall: (id: number) =>
      request<void>(`/admin/halls/${id}/`, { method: "DELETE" }),

    getShowtimes: () => request<AdminShowTime[]>("/admin/showtimes/"),
    createShowtime: (payload: { movie: number; hall: number; start_time: string; price: number }) =>
      request<AdminShowTime>("/admin/showtimes/", { method: "POST", body: JSON.stringify(payload) }),
    deleteShowtime: (id: number) =>
      request<void>(`/admin/showtimes/${id}/`, { method: "DELETE" }),

    getTickets: (status?: string) =>
      request<AdminTicket[]>(`/admin/tickets/${status ? `?status=${status}` : ""}`),
    cancelTicket: (id: number) =>
      request<{ message: string }>(`/admin/tickets/${id}/cancel/`, { method: "POST" }),

    getUsers: () => request<AdminUser[]>("/admin/users/"),
    updateUser: (id: number, payload: { is_staff?: boolean; is_active?: boolean }) =>
      request<AdminUser>(`/admin/users/${id}/`, { method: "PATCH", body: JSON.stringify(payload) }),
  },
};
