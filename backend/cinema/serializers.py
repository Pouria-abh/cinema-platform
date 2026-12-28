from rest_framework import serializers
from .models import Genre, Movie, CinemaHall, ShowTime, Seat, Ticket


class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = ['id', 'title', 'slug']


class CinemaHallSerializer(serializers.ModelSerializer):
    capacity = serializers.IntegerField(read_only=True)

    class Meta:
        model = CinemaHall
        fields = ['id', 'name', 'rows', 'seats_per_row', 'capacity']


class ShowTimeSerializer(serializers.ModelSerializer):
    hall = CinemaHallSerializer(read_only=True)
    jalali_date = serializers.CharField(source='get_jalali_date', read_only=True)
    time_str = serializers.CharField(source='get_time_str', read_only=True)
    period = serializers.CharField(source='get_period_label', read_only=True)
    available_seats = serializers.SerializerMethodField()

    class Meta:
        model = ShowTime
        fields = ['id', 'hall', 'start_time', 'jalali_date', 'time_str', 'period', 'price', 'available_seats']

    def get_available_seats(self, obj):
        total = obj.seats.count()
        booked = Ticket.objects.filter(showtime=obj, status=Ticket.Status.CONFIRMED).count()
        return max(total - booked, 0)


class MovieListSerializer(serializers.ModelSerializer):
    genres = GenreSerializer(many=True, read_only=True)
    image_url = serializers.SerializerMethodField()
    is_expired = serializers.BooleanField(read_only=True)

    class Meta:
        model = Movie
        fields = [
            'id', 'title', 'slug', 'image_url', 'short_description',
            'director', 'duration_minutes', 'release_year', 'rating',
            'genres', 'expire_at', 'is_expired'
        ]

    def get_image_url(self, obj):
        if obj.poster:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.poster.url) if request else obj.poster.url
        return obj.poster_url or None


class MovieDetailSerializer(MovieListSerializer):
    showtimes = ShowTimeSerializer(many=True, read_only=True)

    class Meta(MovieListSerializer.Meta):
        fields = MovieListSerializer.Meta.fields + ['showtimes']


class SeatSerializer(serializers.ModelSerializer):
    is_booked = serializers.SerializerMethodField()

    class Meta:
        model = Seat
        fields = ['id', 'row', 'number', 'label', 'is_vip', 'extra_charge', 'is_booked']

    def get_is_booked(self, obj):
        booked_ids = self.context.get('booked_seat_ids', set())
        return obj.id in booked_ids


class TicketSerializer(serializers.ModelSerializer):
    movie_title = serializers.CharField(source='showtime.movie.title', read_only=True)
    movie_slug = serializers.CharField(source='showtime.movie.slug', read_only=True)
    hall_name = serializers.CharField(source='showtime.hall.name', read_only=True)
    seat_label = serializers.CharField(source='seat.label', read_only=True)
    is_vip = serializers.BooleanField(source='seat.is_vip', read_only=True)
    jalali_date = serializers.CharField(source='showtime.get_jalali_date', read_only=True)
    time_str = serializers.CharField(source='showtime.get_time_str', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Ticket
        fields = [
            'id', 'booking_code', 'movie_title', 'movie_slug', 'hall_name',
            'seat_label', 'is_vip', 'jalali_date', 'time_str',
            'final_price', 'status', 'status_display', 'created_at'
        ]
