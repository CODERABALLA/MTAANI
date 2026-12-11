from django.db import models
CATEGORY_CHOICES = [
    ('Meals', 'Meals'),
    ('Bakery', 'Bakery'),
    ('Snacks', 'Snacks'),
    ('Drinks', 'Drinks'),
]

# Create your models here.
class Listing(models.Model):
    title = models.CharField(max_length=200)
    vendor = models.CharField(max_length=100)
    area = models.CharField(max_length=100)

    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES
    )

    original_price = models.DecimalField(max_digits=10, decimal_places=2)
    discounted_price = models.DecimalField(max_digits=10, decimal_places=2)

    quantity = models.PositiveIntegerField()
    pickup_until = models.CharField(max_length=50)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

    class Meta:
        ordering = ['-created_at']