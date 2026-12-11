from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from accounts.utils import get_role

from .models import Listing
from .serializers import ListingSerializer


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticatedOrReadOnly])
def listing_list(request):
    if request.method == 'GET':
        serializer = ListingSerializer(Listing.objects.all(), many=True)
        return Response(serializer.data)

    if get_role(request.user) != 'vendor':
        return Response({'detail': 'Only vendors can post listings.'}, status=status.HTTP_403_FORBIDDEN)

    serializer = ListingSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(owner=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticatedOrReadOnly])
def listing_detail(request, pk):
    try:
        listing = Listing.objects.get(pk=pk)
    except Listing.DoesNotExist:
        return Response({'detail': 'Listing not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(ListingSerializer(listing).data)

    if listing.owner != request.user:
        return Response({'detail': 'You can only change your own listings.'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'PUT':
        serializer = ListingSerializer(listing, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    listing.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)