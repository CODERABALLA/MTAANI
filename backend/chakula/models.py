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
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name='chakula_listings',
    )
    title = models.CharField(max_length=200)
    vendor = models.CharField(max_length=150)
    area = models.CharField(max_length=100)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    original_price = models.DecimalField(max_digits=10, decimal_places=2)
    discounted_price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField()
    pickup_until = models.CharField(max_length=50)
    image_url = models.URLField(max_length=500, blank=True)
    image = models.ImageField(
        upload_to='food_listings/',
        blank=True,
        null=True
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class Reservation(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('cancelled', 'Cancelled'),
    ]

    listing = models.ForeignKey(
        Listing,
        on_delete=models.CASCADE,
        related_name='reservations',
    )
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reservations',
    )
    quantity = models.PositiveIntegerField()
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    phone = models.CharField(max_length=15)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
    )
    pickup_code = models.CharField(max_length=12, blank=True)
    mpesa_receipt = models.CharField(max_length=50, blank=True)
    checkout_request_id = models.CharField(max_length=100, blank=True, default='')
    merchant_request_id = models.CharField(max_length=100, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Reservation #{self.pk} - {self.listing.title}"