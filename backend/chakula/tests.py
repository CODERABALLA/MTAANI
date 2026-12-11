from django.contrib.auth.models import User
from django.test import TestCase

from .models import Listing, Reservation
from .serializers import ListingSerializer, ReservationSerializer


class ListingSerializerTests(TestCase):
    def test_owner_is_saved_and_returned_read_only(self):
        owner = User.objects.create_user(username='vendor', password='password')
        listing = Listing.objects.create(
            owner=owner,
            title='Bread',
            vendor='Local Bakery',
            area='Town',
            category='Bakery',
            original_price='100.00',
            discounted_price='75.00',
            quantity=2,
            pickup_until='18:00',
        )

        data = ListingSerializer(listing).data

        self.assertEqual(data['owner'], owner.pk)
        self.assertEqual(data['owner_name'], 'vendor')


class ReservationSerializerTests(TestCase):
    def test_new_reservation_defaults_pending_and_hides_unissued_pickup_code(self):
        customer = User.objects.create_user(username='customer', password='password')
        listing = Listing.objects.create(
            title='Bread',
            vendor='Local Bakery',
            area='Town',
            category='Bakery',
            original_price='100.00',
            discounted_price='75.00',
            quantity=2,
            pickup_until='18:00',
        )
        reservation = Reservation.objects.create(
            listing=listing,
            customer=customer,
            quantity=1,
            amount='75.00',
            phone='0712345678',
        )

        data = ReservationSerializer(reservation).data

        self.assertEqual(data['status'], 'pending')
        self.assertEqual(data['pickup_code'], '')
