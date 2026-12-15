from django.db import transaction
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
    IsAuthenticatedOrReadOnly,
)
from rest_framework.response import Response

from accounts.utils import get_role
from . import mpesa
from .models import Listing, Reservation
from .serializers import ListingSerializer, ReservationSerializer


# FOOD LISTINGS
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticatedOrReadOnly])
def listing_list(request):
    if request.method == 'GET':
        listings = Listing.objects.all()
        serializer = ListingSerializer(listings, many=True)
        return Response(serializer.data)

    if get_role(request.user) != 'vendor':
        return Response(
            {'detail': 'Only vendors can post listings.'},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = ListingSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save(owner=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticatedOrReadOnly])
def listing_detail(request, pk):
    listing = get_object_or_404(Listing, pk=pk)

    if request.method == 'GET':
        return Response(ListingSerializer(listing).data)

    if listing.owner != request.user:
        return Response(
            {'detail': 'You can only change your own listings.'},
            status=status.HTTP_403_FORBIDDEN
        )

    if request.method == 'PUT':
        serializer = ListingSerializer(
            listing,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    listing.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# FOOD RESERVATIONS
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_reservation(request, pk):
    with transaction.atomic():
        listing = get_object_or_404(
            Listing.objects.select_for_update(),
            pk=pk
        )

        if listing.owner_id == request.user.id:
            return Response(
                {'detail': 'You cannot reserve your own listing.'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ReservationSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        quantity = serializer.validated_data['quantity']

        if quantity > listing.quantity:
            return Response(
                {'detail': 'Not enough food is available.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        amount = listing.discounted_price * quantity

        reservation = serializer.save(
            listing=listing,
            customer=request.user,
            amount=amount
        )

        listing.quantity -= quantity
        listing.save(update_fields=['quantity'])

    return Response(
        ReservationSerializer(reservation).data,
        status=status.HTTP_201_CREATED
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def reservation_list(request):
    reservations = Reservation.objects.filter(
        customer=request.user
    ).select_related('listing').order_by('-created_at')

    return Response(
        ReservationSerializer(reservations, many=True).data
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def reservation_detail(request, pk):
    reservation = get_object_or_404(Reservation, pk=pk)

    if reservation.customer_id != request.user.id:
        return Response(
            {'detail': 'This is not your reservation.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    return Response(ReservationSerializer(reservation).data)


# --- M-PESA PAYMENT ---

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def pay_reservation(request, pk):
    """Send the M-Pesa prompt to the customer."""
    reservation = get_object_or_404(Reservation, pk=pk)

    if reservation.customer_id != request.user.id:
        return Response(
            {'detail': 'This is not your reservation.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    if reservation.status == 'paid':
        return Response(
            {'detail': 'This reservation is already paid.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if reservation.status == 'cancelled':
        return Response(
            {'detail': 'This reservation was cancelled.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        result = mpesa.stk_push(
            phone=reservation.phone,
            amount=reservation.amount,
            account_ref=f"MTAANI{reservation.id}",
            description="Chakula order",
        )
    except Exception as exc:
        return Response(
            {'detail': f'Could not reach M-Pesa: {exc}'},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    if result.get('ResponseCode') != '0':
        return Response(
            {
                'detail': result.get('errorMessage')
                or result.get('ResponseDescription')
                or 'M-Pesa rejected the request.'
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    reservation.checkout_request_id = result.get('CheckoutRequestID', '')
    reservation.merchant_request_id = result.get('MerchantRequestID', '')
    reservation.save(update_fields=['checkout_request_id', 'merchant_request_id'])

    return Response({
        'detail': 'Check your phone and enter your M-Pesa PIN.',
        'checkout_request_id': reservation.checkout_request_id,
    })


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def mpesa_callback(request):
    """Safaricom calls this when the customer finishes paying."""
    try:
        body = request.data
        callback = body.get('Body', {}).get('stkCallback', {})
        checkout_id = callback.get('CheckoutRequestID')
        result_code = callback.get('ResultCode')
        items = callback.get('CallbackMetadata', {}).get('Item', [])

        receipt = ''
        for item in items:
            if item.get('Name') == 'MpesaReceiptNumber':
                receipt = item.get('Value', '')
                break

        reservation = Reservation.objects.filter(
            checkout_request_id=checkout_id
        ).first()

        if reservation and result_code == 0:
            reservation.status = 'paid'
            reservation.mpesa_receipt = receipt
            if not reservation.pickup_code:
                reservation.pickup_code = mpesa.generate_pickup_code()
            reservation.save(update_fields=['status', 'mpesa_receipt', 'pickup_code'])
    except Exception:
        pass

    return Response({'ResultCode': 0, 'ResultDesc': 'Accepted'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def simulate_payment(request, pk):
    """Demo endpoint: marks a reservation as paid without real M-Pesa."""
    reservation = get_object_or_404(Reservation, pk=pk)

    if reservation.customer_id != request.user.id:
        return Response(
            {'detail': 'This is not your reservation.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    if reservation.status != 'pending':
        return Response(
            {'detail': 'Only pending reservations can be paid.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    reservation.status = 'paid'
    reservation.mpesa_receipt = 'SIMULATED'
    reservation.pickup_code = mpesa.generate_pickup_code()
    reservation.save(update_fields=['status', 'mpesa_receipt', 'pickup_code'])

    return Response(ReservationSerializer(reservation).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_reservation(request, pk):
    with transaction.atomic():
        reservation = get_object_or_404(
            Reservation.objects.select_for_update(),
            pk=pk,
        )

        if reservation.customer_id != request.user.id:
            return Response(
                {'detail': 'This is not your reservation.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        if reservation.status != 'pending':
            return Response(
                {'detail': 'Only pending reservations can be cancelled.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        reservation.status = 'cancelled'
        reservation.save(update_fields=['status'])

        listing = Listing.objects.select_for_update().get(pk=reservation.listing_id)
        listing.quantity += reservation.quantity
        listing.save(update_fields=['quantity'])

    return Response({'detail': 'Reservation cancelled.'})