from django.conf import settings
from django.db import models

CATEGORY_CHOICES = [
    ('Meals', 'Meals'),
    ('Bakery', 'Bakery'),
    ('Snacks', 'Snacks'),
    ('Drinks', 'Drinks'),
]


class Listing(models.Model):
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True,
        on_delete=models.CASCADE, related_name='listings',
    )
    title = models.CharField(max_length=200)
    vendor = models.CharField(max_length=150)
    area = models.CharField(max_length=100)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    original_price = models.PositiveIntegerField()
    discounted_price = models.PositiveIntegerField()
    quantity = models.PositiveIntegerField()
    pickup_until = models.CharField(max_length=50)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title