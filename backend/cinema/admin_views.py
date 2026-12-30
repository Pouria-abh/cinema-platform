from django.db.models import Sum, Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from accounts.models import User
from .models import Genre, Movie, CinemaHall, ShowTime, Seat, Ticket
from .admin_serializers import (
    AdminGenreSerializer,
    AdminMovieSerializer,
    AdminHallSerializer,
    AdminShowTimeSerializer,
    AdminTicketSerializer,
    AdminUserSerializer,
)


class AdminDashboardStatsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        confirmed_tickets = Ticket.objects.filter(status=Ticket.Status.CONFIRMED)
        total_revenue = confirmed_tickets.aggregate(total=Sum('final_price'))['total'] or 0
        total_confirmed = confirmed_tickets.count()
        total_cancelled = Ticket.objects.filter(status=Ticket.Status.CANCELLED).count()

        total_seats = Seat.objects.count()
        occupancy_rate = round((total_confirmed / total_seats) * 100, 1) if total_seats > 0 else 0

        revenue_by_movie = list(
            Movie.objects.annotate(
                tickets_count=Count(
                    'showtimes__tickets',
                    filter=Q(showtimes__tickets__status=Ticket.Status.CONFIRMED)
                ),
                revenue=Sum(
                    'showtimes__tickets__final_price',
                    filter=Q(showtimes__tickets__status=Ticket.Status.CONFIRMED)
                ),
            )
            .values('id', 'title', 'tickets_count', 'revenue')
            .order_by('-revenue', '-tickets_count')[:6]
        )
        for item in revenue_by_movie:
            item['revenue'] = item['revenue'] or 0

        recent_tickets = (
            Ticket.objects.select_related('user', 'showtime__movie', 'showtime__hall', 'seat')
            .order_by('-created_at')[:8]
        )

        return Response({
            'total_revenue': total_revenue,
            'confirmed_tickets': total_confirmed,
            'cancelled_tickets': total_cancelled,
            'active_movies': Movie.objects.filter(is_active=True).count(),
            'total_movies': Movie.objects.count(),
            'total_halls': CinemaHall.objects.count(),
            'total_showtimes': ShowTime.objects.count(),
            'total_users': User.objects.count(),
            'occupancy_rate': occupancy_rate,
            'revenue_by_movie': revenue_by_movie,
            'recent_tickets': AdminTicketSerializer(recent_tickets, many=True).data,
        })


class AdminGenreListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminGenreSerializer
    queryset = Genre.objects.all()


class AdminGenreDeleteView(generics.DestroyAPIView):
    permission_classes = [IsAdminUser]
    queryset = Genre.objects.all()


class AdminMovieListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminMovieSerializer
    queryset = Movie.objects.prefetch_related('genres').all()


class AdminMovieDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminMovieSerializer
    queryset = Movie.objects.prefetch_related('genres').all()


class AdminHallListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminHallSerializer
    queryset = CinemaHall.objects.all()


class AdminHallDeleteView(generics.DestroyAPIView):
    permission_classes = [IsAdminUser]
    queryset = CinemaHall.objects.all()


class AdminShowTimeListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminShowTimeSerializer
    queryset = ShowTime.objects.select_related('movie', 'hall').all()


class AdminShowTimeDeleteView(generics.DestroyAPIView):
    permission_classes = [IsAdminUser]
    queryset = ShowTime.objects.all()


class AdminTicketListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminTicketSerializer

    def get_queryset(self):
        qs = Ticket.objects.select_related('user', 'showtime__movie', 'showtime__hall', 'seat')
        ticket_status = self.request.query_params.get('status')
        if ticket_status in (Ticket.Status.CONFIRMED, Ticket.Status.CANCELLED):
            qs = qs.filter(status=ticket_status)
        return qs


class AdminTicketCancelView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        ticket = get_object_or_404(Ticket, pk=pk)
        if ticket.status == Ticket.Status.CANCELLED:
            return Response({'detail': 'این بلیط قبلاً لغو شده است.'}, status=status.HTTP_400_BAD_REQUEST)
        ticket.status = Ticket.Status.CANCELLED
        ticket.save(update_fields=['status'])
        return Response({'message': 'بلیط توسط ادمین لغو شد.'})


class AdminUserListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminUserSerializer
    queryset = User.objects.all().order_by('-date_joined')


class AdminUserUpdateView(generics.UpdateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminUserSerializer
    queryset = User.objects.all()
