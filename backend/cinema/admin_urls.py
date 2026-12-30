from django.urls import path
from .admin_views import (
    AdminDashboardStatsView,
    AdminGenreListCreateView,
    AdminGenreDeleteView,
    AdminMovieListCreateView,
    AdminMovieDetailView,
    AdminHallListCreateView,
    AdminHallDeleteView,
    AdminShowTimeListCreateView,
    AdminShowTimeDeleteView,
    AdminTicketListView,
    AdminTicketCancelView,
    AdminUserListView,
    AdminUserUpdateView,
)

urlpatterns = [
    path('stats/', AdminDashboardStatsView.as_view(), name='admin_stats'),
    path('genres/', AdminGenreListCreateView.as_view(), name='admin_genres'),
    path('genres/<int:pk>/', AdminGenreDeleteView.as_view(), name='admin_genre_delete'),
    path('movies/', AdminMovieListCreateView.as_view(), name='admin_movies'),
    path('movies/<int:pk>/', AdminMovieDetailView.as_view(), name='admin_movie_detail'),
    path('halls/', AdminHallListCreateView.as_view(), name='admin_halls'),
    path('halls/<int:pk>/', AdminHallDeleteView.as_view(), name='admin_hall_delete'),
    path('showtimes/', AdminShowTimeListCreateView.as_view(), name='admin_showtimes'),
    path('showtimes/<int:pk>/', AdminShowTimeDeleteView.as_view(), name='admin_showtime_delete'),
    path('tickets/', AdminTicketListView.as_view(), name='admin_tickets'),
    path('tickets/<int:pk>/cancel/', AdminTicketCancelView.as_view(), name='admin_ticket_cancel'),
    path('users/', AdminUserListView.as_view(), name='admin_users'),
    path('users/<int:pk>/', AdminUserUpdateView.as_view(), name='admin_user_update'),
]
