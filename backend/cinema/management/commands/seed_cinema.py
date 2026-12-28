from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from cinema.models import Genre, Movie, CinemaHall, ShowTime


class Command(BaseCommand):
    help = 'ایجاد داده‌های نمونه (ژانر، فیلم، سالن، سانس و صندلی)'

    def handle(self, *args, **options):
        genres_data = [
            ('درام', 'drama'),
            ('اکشن', 'action'),
            ('علمی‌تخیلی', 'sci-fi'),
            ('کمدی', 'comedy'),
            ('هیجان‌انگیز', 'thriller'),
        ]
        genres = {}
        for title, slug in genres_data:
            obj, _ = Genre.objects.get_or_create(slug=slug, defaults={'title': title})
            genres[slug] = obj

        hall1, _ = CinemaHall.objects.get_or_create(
            name='سالن ۱ (اصلی)', defaults={'rows': 5, 'seats_per_row': 8}
        )
        hall2, _ = CinemaHall.objects.get_or_create(
            name='سالن ۲ (VIP)', defaults={'rows': 4, 'seats_per_row': 6}
        )

        movies_data = [
            {
                'title': 'ابد و یک روز',
                'slug': 'abad-o-yek-rooz',
                'director': 'سعید روستایی',
                'duration_minutes': 115,
                'release_year': 1394,
                'rating': 8.4,
                'short_description': 'خانواده‌ای درگیر مشکلات معیشتی در آستانه ازدواج دختر کوچکشان با چالش‌ها و تصمیم‌های سرنوشت‌ساز روبه‌رو می‌شوند.',
                'genres': ['drama'],
            },
            {
                'title': 'میان‌ستاره‌ای',
                'slug': 'interstellar',
                'director': 'کریستوفر نولان',
                'duration_minutes': 169,
                'release_year': 2014,
                'rating': 8.7,
                'short_description': 'گروهی از فضانوردان از طریق کرم‌چاله‌ای در فضا به دنبال سیاره‌ای جدید برای بقای نسل بشر سفر می‌کنند.',
                'genres': ['sci-fi', 'drama'],
            },
            {
                'title': 'شوالیه تاریکی',
                'slug': 'the-dark-knight',
                'director': 'کریستوفر نولان',
                'duration_minutes': 152,
                'release_year': 2008,
                'rating': 9.0,
                'short_description': 'بتمن برای نجات گاتهام باید با یکی از بزرگ‌ترین آزمون‌های روانی و اخلاقی خود یعنی جوکر روبه‌رو شود.',
                'genres': ['action', 'thriller'],
            },
            {
                'title': 'فسیل',
                'slug': 'fossil',
                'director': 'کریم امینی',
                'duration_minutes': 110,
                'release_year': 1401,
                'rating': 7.5,
                'short_description': 'داستان سه دوست و یک گروه موسیقی که پس از سال‌ها کما با تغییرات دنیای جدید روبه‌رو می‌شوند.',
                'genres': ['comedy'],
            },
        ]

        now = timezone.now().replace(minute=0, second=0, microsecond=0)
        for idx, m in enumerate(movies_data):
            movie, created = Movie.objects.get_or_create(
                slug=m['slug'],
                defaults={
                    'title': m['title'],
                    'director': m['director'],
                    'duration_minutes': m['duration_minutes'],
                    'release_year': m['release_year'],
                    'rating': m['rating'],
                    'short_description': m['short_description'],
                    'is_active': True,
                }
            )
            movie.genres.set([genres[g] for g in m['genres']])
            if not movie.showtimes.exists():
                ShowTime.objects.create(
                    movie=movie,
                    hall=hall1 if idx % 2 == 0 else hall2,
                    start_time=now + timedelta(days=1, hours=16 + idx),
                    price=120000,
                )
                ShowTime.objects.create(
                    movie=movie,
                    hall=hall2 if idx % 2 == 0 else hall1,
                    start_time=now + timedelta(days=1, hours=20),
                    price=150000,
                )

        self.stdout.write(self.style.SUCCESS('داده‌های نمونه با موفقیت ایجاد شدند (به همراه صندلی‌های هر سانس).'))
