from rest_framework import serializers
from django.utils.text import slugify
from accounts.models import User
from .models import Genre, Movie, CinemaHall, ShowTime, Ticket


class AdminGenreSerializer(serializers.ModelSerializer):
    movies_count = serializers.IntegerField(source='movies.count', read_only=True)

    class Meta:
        model = Genre
        fields = ['id', 'title', 'slug', 'movies_count']
        extra_kwargs = {'slug': {'required': False, 'allow_blank': True}}

    def validate(self, attrs):
        if not attrs.get('slug'):
            attrs['slug'] = slugify(attrs['title'], allow_unicode=True)
        return attrs


class AdminMovieSerializer(serializers.ModelSerializer):
    genre_ids = serializers.PrimaryKeyRelatedField(
        source='genres',
        queryset=Genre.objects.all(),
        many=True,
        write_only=True,
        required=False,
    )
    genres = AdminGenreSerializer(many=True, read_only=True)
    image_url = serializers.SerializerMethodField()
    showtimes_count = serializers.IntegerField(source='showtimes.count', read_only=True)

    class Meta:
        model = Movie
        fields = [
            'id', 'title', 'slug', 'poster_url', 'image_url', 'short_description',
            'director', 'duration_minutes', 'release_year', 'rating',
            'genres', 'genre_ids', 'is_active', 'expire_at', 'showtimes_count', 'created_at'
        ]
        extra_kwargs = {'slug': {'required': False, 'allow_blank': True}}

    def get_image_url(self, obj):
        if obj.poster:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.poster.url) if request else obj.poster.url
        return obj.poster_url or None

    def validate(self, attrs):
        if not attrs.get('slug') and attrs.get('title'):
            base_slug = slugify(attrs['title'], allow_unicode=True)
            attrs['slug'] = base_slug
        return attrs


class AdminHallSerializer(serializers.ModelSerializer):
    capacity = serializers.IntegerField(read_only=True)

    class Meta:
        model = CinemaHall
        fields = ['id', 'name', 'rows', 'seats_per_row', 'capacity']


class AdminShowTimeSerializer(serializers.ModelSerializer):
    movie_title = serializers.CharField(source='movie.title', read_only=True)
    hall_name = serializers.CharField(source='hall.name', read_only=True)
    jalali_date = serializers.CharField(source='get_jalali_date', read_only=True)
    time_str = serializers.CharField(source='get_time_str', read_only=True)
    total_seats = serializers.IntegerField(source='seats.count', read_only=True)
    booked_seats = serializers.SerializerMethodField()

    class Meta:
        model = ShowTime
        fields = [
            'id', 'movie', 'movie_title', 'hall', 'hall_name',
            'start_time', 'jalali_date', 'time_str', 'price',
            'total_seats', 'booked_seats'
        ]

    def get_booked_seats(self, obj):
        return obj.tickets.filter(status=Ticket.Status.CONFIRMED).count()


class AdminTicketSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    user_full_name = serializers.SerializerMethodField()
    movie_title = serializers.CharField(source='showtime.movie.title', read_only=True)
    hall_name = serializers.CharField(source='showtime.hall.name', read_only=True)
    seat_label = serializers.CharField(source='seat.label', read_only=True)
    is_vip = serializers.BooleanField(source='seat.is_vip', read_only=True)
    jalali_date = serializers.CharField(source='showtime.get_jalali_date', read_only=True)
    time_str = serializers.CharField(source='showtime.get_time_str', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Ticket
        fields = [
            'id', 'booking_code', 'username', 'user_full_name',
            'movie_title', 'hall_name', 'seat_label', 'is_vip',
            'jalali_date', 'time_str', 'final_price',
            'status', 'status_display', 'created_at'
        ]

    def get_user_full_name(self, obj):
        return str(obj.user)


class AdminUserSerializer(serializers.ModelSerializer):
    tickets_count = serializers.IntegerField(source='tickets.count', read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'first_name', 'last_name', 'email',
            'mobile', 'is_staff', 'is_active', 'date_joined', 'tickets_count'
        ]
        read_only_fields = ['id', 'username', 'date_joined', 'tickets_count']
