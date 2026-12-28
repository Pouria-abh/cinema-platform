from django.urls import path
from .views import (
    GenreListView,
    MovieListView,
    MovieDetailView,
    ShowTimeSeatsView,
    BookTicketsView,
    MyTicketsView,
    CancelTicketView,
)

urlpatterns = [
    path('genres/', GenreListView.as_view(), name='genre_list'),
    path('movies/', MovieListView.as_view(), name='movie_list'),
    path('movies/<str:slug>/', MovieDetailView.as_view(), name='movie_detail'),
    path('showtimes/<int:showtime_id>/seats/', ShowTimeSeatsView.as_view(), name='showtime_seats'),
    path('tickets/book/', BookTicketsView.as_view(), name='book_tickets'),
    path('tickets/my/', MyTicketsView.as_view(), name='my_tickets'),
    path('tickets/<int:ticket_id>/cancel/', CancelTicketView.as_view(), name='cancel_ticket'),
]
