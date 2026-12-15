from rest_framework import serializers
from .models import Listing, Reservation


class ListingSerializer(serializers.ModelSerializer):
    owner_name = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = '__all__'
        read_only_fields = ['owner', 'created_at']

    def get_owner_name(self, obj):
        return obj.owner.username if obj.owner else None

    def validate(self, data):
        original = data.get(
            'original_price',
            getattr(self.instance, 'original_price', None)
        )
        discounted = data.get(
            'discounted_price',
            getattr(self.instance, 'discounted_price', None)
        )

        if (
            original is not None
            and discounted is not None
            and discounted >= original
        ):
            raise serializers.ValidationError(
                'Discounted price must be lower than the original price.'
            )

        return data


class ReservationSerializer(serializers.ModelSerializer):
    listing_title = serializers.CharField(
        source='listing.title',
        read_only=True
    )
    customer_name = serializers.CharField(
        source='customer.username',
        read_only=True
    )
    pickup_code = serializers.SerializerMethodField()

    class Meta:
        model = Reservation
        fields = [
            'id', 'listing', 'listing_title', 'customer_name',
            'quantity', 'amount', 'phone', 'status',
            'pickup_code', 'mpesa_receipt', 'created_at',
        ]
        read_only_fields = ['listing', 'amount', 'status', 'pickup_code', 'mpesa_receipt']

    def get_pickup_code(self, obj):
        return obj.pickup_code if obj.status == 'paid' else ''