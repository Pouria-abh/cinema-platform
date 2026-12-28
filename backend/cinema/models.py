import uuid
import jdatetime
from django.conf import settings
from django.db import models
from django.utils import timezone
from django.core.validators import MinValueValidator, MaxValueValidator


class Genre(models.Model):
    title = models.CharField(max_length=100, verbose_name='نام ژانر')
    slug = models.SlugField(max_length=100, unique=True, allow_unicode=True, verbose_name='اسلاگ')

    class Meta:
        verbose_name = 'ژانر'
        verbose_name_plural = 'ژانرها'
        ordering = ['title']

    def __str__(self):
        return self.title


class Movie(models.Model):
    title = models.CharField(max_length=200, verbose_name='نام فیلم')
    slug = models.SlugField(max_length=220, unique=True, allow_unicode=True, verbose_name='اسلاگ')
    poster = models.ImageField(upload_to='posters/', null=True, blank=True, verbose_name='پوستر')
    poster_url = models.URLField(null=True, blank=True, verbose_name='لینک پوستر (اختیاری)')
    short_description = models.TextField(blank=True, verbose_name='خلاصه داستان')
    director = models.CharField(max_length=150, blank=True, verbose_name='کارگردان')
    duration_minutes = models.PositiveIntegerField(default=100, verbose_name='مدت زمان (دقیقه)')
    release_year = models.PositiveIntegerField(default=1404, verbose_name='سال تولید')
    rating = models.DecimalField(
        max_digits=3,
        decimal_places=1,
        default=8.0,
        validators=[MinValueValidator(0), MaxValueValidator(10)],
        verbose_name='امتیاز'
    )
    genres = models.ManyToManyField(Genre, related_name='movies', verbose_name='ژانرها')
    is_active = models.BooleanField(default=True, verbose_name='فعال')
    expire_at = models.DateTimeField(null=True, blank=True, verbose_name='تاریخ پایان اکران')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'فیلم'
        verbose_name_plural = 'فیلم‌ها'
        ordering = ['-created_at']

    def __str__(self):
        return self.title

    @property
    def is_expired(self):
        return bool(self.expire_at and self.expire_at < timezone.now())


class CinemaHall(models.Model):
    name = models.CharField(max_length=80, verbose_name='نام سالن')
    rows = models.PositiveIntegerField(default=5, validators=[MinValueValidator(1), MaxValueValidator(20)], verbose_name='تعداد ردیف')
    seats_per_row = models.PositiveIntegerField(default=8, validators=[MinValueValidator(1), MaxValueValidator(20)], verbose_name='تعداد صندلی در هر ردیف')

    class Meta:
        verbose_name = 'سالن سینما'
        verbose_name_plural = 'سالن‌های سینما'

    @property
    def capacity(self):
        return self.rows * self.seats_per_row

    def __str__(self):
        return f"{self.name} ({self.capacity} صندلی)"


class ShowTime(models.Model):
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE, related_name='showtimes', verbose_name='فیلم')
    hall = models.ForeignKey(CinemaHall, on_delete=models.CASCADE, related_name='showtimes', verbose_name='سالن')
    start_time = models.DateTimeField(verbose_name='زمان شروع سانس')
    price = models.PositiveIntegerField(default=120000, verbose_name='قیمت پایه (تومان)')

    class Meta:
        verbose_name = 'سانس'
        verbose_name_plural = 'سانس‌ها'
        ordering = ['start_time']

    def __str__(self):
        return f"{self.movie.title} | {self.hall.name} | {self.get_jalali_date()} {self.get_time_str()}"

    def get_jalali_date(self):
        local_dt = timezone.localtime(self.start_time)
        jdate = jdatetime.datetime.fromgregorian(datetime=local_dt)
        return jdate.strftime('%Y/%m/%d')

    def get_time_str(self):
        local_dt = timezone.localtime(self.start_time)
        return local_dt.strftime('%H:%M')

    def get_period_label(self):
        hour = timezone.localtime(self.start_time).hour
        if 6 <= hour < 12:
            return 'صبح'
        if 12 <= hour < 17:
            return 'بعدازظهر'
        if 17 <= hour < 21:
            return 'عصر'
        return 'شب'

    def generate_seats(self):
        if self.seats.exists():
            return
        row_letters = 'ABCDEFGHIJKLMNOPQRST'
        seats_to_create = []
        for r in range(self.hall.rows):
            row_label = row_letters[r]
            is_vip = (r == self.hall.rows - 1)  # Last row VIP by default
            for c in range(1, self.hall.seats_per_row + 1):
                seats_to_create.append(
                    Seat(
                        showtime=self,
                        row=row_label,
                        number=c,
                        label=f"{row_label}{c}",
                        is_vip=is_vip,
                        extra_charge=30000 if is_vip else 0,
                    )
                )
        Seat.objects.bulk_create(seats_to_create)

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        super().save(*args, **kwargs)
        if is_new:
            self.generate_seats()


class Seat(models.Model):
    showtime = models.ForeignKey(ShowTime, on_delete=models.CASCADE, related_name='seats', verbose_name='سانس')
    row = models.CharField(max_length=5, verbose_name='ردیف')
    number = models.PositiveIntegerField(verbose_name='شماره صندلی')
    label = models.CharField(max_length=15, verbose_name='برچسب')
    is_vip = models.BooleanField(default=False, verbose_name='VIP')
    extra_charge = models.PositiveIntegerField(default=0, verbose_name='هزینه اضافه (تومان)')

    class Meta:
        verbose_name = 'صندلی'
        verbose_name_plural = 'صندلی‌ها'
        ordering = ['row', 'number']
        constraints = [
            models.UniqueConstraint(fields=['showtime', 'label'], name='unique_showtime_seat')
        ]

    def __str__(self):
        return f"{self.label} ({self.showtime})"


class Ticket(models.Model):
    class Status(models.TextChoices):
        CONFIRMED = 'confirmed', 'تایید شده'
        CANCELLED = 'cancelled', 'لغو شده'

    booking_code = models.UUIDField(default=uuid.uuid4, editable=False, unique=True, verbose_name='کد رهگیری')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='tickets', verbose_name='کاربر')
    showtime = models.ForeignKey(ShowTime, on_delete=models.CASCADE, related_name='tickets', verbose_name='سانس')
    seat = models.ForeignKey(Seat, on_delete=models.CASCADE, related_name='tickets', verbose_name='صندلی')
    final_price = models.PositiveIntegerField(verbose_name='مبلغ نهایی (تومان)')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.CONFIRMED, verbose_name='وضعیت')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='تاریخ رزرو')

    class Meta:
        verbose_name = 'بلیط'
        verbose_name_plural = 'بلیط‌ها'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.showtime.movie.title} - {self.seat.label}"
