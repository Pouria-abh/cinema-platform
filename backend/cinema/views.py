from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from .models import Genre, Movie, ShowTime, Seat, Ticket
from .serializers import (
    GenreSerializer,
    MovieListSerializer,
    MovieDetailSerializer,
    SeatSerializer,
    TicketSerializer,
)


class GenreListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = GenreSerializer
    queryset = Genre.objects.all()


class MovieListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = MovieListSerializer

    def get_queryset(self):
        qs = Movie.objects.filter(is_active=True).prefetch_related('genres')
        genre = self.request.query_params.get('genre')
        search = self.request.query_params.get('search')
        if genre:
            qs = qs.filter(genres__slug=genre)
        if search:
            qs = qs.filter(title__icontains=search)
        return qs.distinct()


class MovieDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = MovieDetailSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Movie.objects.filter(is_active=True).prefetch_related('genres', 'showtimes__hall')


class ShowTimeSeatsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, showtime_id):
        showtime = get_object_or_404(ShowTime.objects.select_related('movie', 'hall'), pk=showtime_id)
        seats = showtime.seats.all()
        booked_ids = set(
            Ticket.objects.filter(showtime=showtime, status=Ticket.Status.CONFIRMED)
            .values_list('seat_id', flat=True)
        )
        return Response({
            'showtime_id': showtime.id,
            'movie_title': showtime.movie.title,
            'hall_name': showtime.hall.name,
            'rows': showtime.hall.rows,
            'seats_per_row': showtime.hall.seats_per_row,
            'base_price': showtime.price,
            'jalali_date': showtime.get_jalali_date(),
            'time_str': showtime.get_time_str(),
            'period': showtime.get_period_label(),
            'seats': SeatSerializer(seats, many=True, context={'booked_seat_ids': booked_ids}).data,
        })


class BookTicketsView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        showtime_id = request.data.get('showtime_id')
        seat_ids = request.data.get('seat_ids', [])

        if not showtime_id or not isinstance(seat_ids, list) or len(seat_ids) == 0:
            return Response(
                {'detail': 'لطفاً سانس و حداقل یک صندلی را انتخاب کنید.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        showtime = get_object_or_404(ShowTime.objects.select_related('movie', 'hall'), pk=showtime_id)

        with transaction.atomic():
            seats = list(Seat.objects.select_for_update().filter(id__in=seat_ids, showtime=showtime))
            if len(seats) != len(set(seat_ids)):
                return Response(
                    {'detail': 'صندلی‌های انتخاب‌شده معتبر نیستند.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            already_booked = list(
                Ticket.objects.filter(
                    showtime=showtime,
                    seat_id__in=seat_ids,
                    status=Ticket.Status.CONFIRMED,
                ).values_list('seat__label', flat=True)
            )
            if already_booked:
                return Response(
                    {'detail': f"صندلی‌های {', '.join(already_booked)} قبلاً رزرو شده‌اند."},
                    status=status.HTTP_409_CONFLICT
                )

            tickets = []
            for seat in seats:
                ticket = Ticket.objects.create(
                    user=request.user,
                    showtime=showtime,
                    seat=seat,
                    final_price=showtime.price + seat.extra_charge,
                    status=Ticket.Status.CONFIRMED,
                )
                tickets.append(ticket)

        return Response({
            'message': 'رزرو بلیط با موفقیت ثبت شد.',
            'tickets': TicketSerializer(tickets, many=True).data,
        }, status=status.HTTP_201_CREATED)


class MyTicketsView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = TicketSerializer

    def get_queryset(self):
        return (
            Ticket.objects.filter(user=self.request.user)
            .select_related('showtime__movie', 'showtime__hall', 'seat')
        )


class CancelTicketView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, ticket_id):
        ticket = get_object_or_404(Ticket, pk=ticket_id, user=request.user)
        if ticket.status == Ticket.Status.CANCELLED:
            return Response({'detail': 'این بلیط قبلاً لغو شده است.'}, status=status.HTTP_400_BAD_REQUEST)
        ticket.status = Ticket.Status.CANCELLED
        ticket.save(update_fields=['status'])
        return Response({'message': 'بلیط با موفقیت لغو شد و صندلی آزاد گردید.'})
