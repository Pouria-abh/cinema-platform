from django.contrib import admin
from .models import Genre, Movie, CinemaHall, ShowTime, Seat, Ticket


@admin.register(Genre)
class GenreAdmin(admin.ModelAdmin):
    list_display = ('title', 'slug')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(Movie)
class MovieAdmin(admin.ModelAdmin):
    list_display = ('title', 'director', 'release_year', 'rating', 'is_active')
    list_editable = ('is_active',)
    list_filter = ('is_active', 'genres')
    search_fields = ('title', 'director')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(CinemaHall)
class CinemaHallAdmin(admin.ModelAdmin):
    list_display = ('name', 'rows', 'seats_per_row', 'capacity')


@admin.register(ShowTime)
class ShowTimeAdmin(admin.ModelAdmin):
    list_display = ('movie', 'hall', 'start_time', 'price')
    list_filter = ('hall', 'movie')


@admin.register(Seat)
class SeatAdmin(admin.ModelAdmin):
    list_display = ('label', 'showtime', 'is_vip', 'extra_charge')
    list_filter = ('is_vip', 'showtime')


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ('booking_code', 'user', 'showtime', 'seat', 'final_price', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('booking_code', 'user__username')
