from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    mobile = models.CharField(
        max_length=15,
        unique=True,
        null=True,
        blank=True,
        verbose_name='شماره موبایل',
    )

    class Meta:
        verbose_name = 'کاربر'
        verbose_name_plural = 'کاربران'

    def __str__(self):
        full_name = self.get_full_name().strip()
        return full_name if full_name else self.username
