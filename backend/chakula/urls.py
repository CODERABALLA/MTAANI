from django.urls import path
from . import views

urlpatterns = [
    path('listings/', views.listing_list, name='listing-list'),
    path('listings/<int:pk>/', views.listing_detail, name='listing-detail'),
    path('listings/<int:pk>/reserve/', views.create_reservation, name='create-reservation'),
    path('reservations/', views.reservation_list, name='reservation-list'),
    path('reservations/<int:pk>/', views.reservation_detail, name='reservation-detail'),
    path('reservations/<int:pk>/pay/', views.pay_reservation, name='pay-reservation'),
    path('reservations/<int:pk>/cancel/', views.cancel_reservation, name='cancel-reservation'),
    path('mpesa/callback/', views.mpesa_callback, name='mpesa-callback'),
    path('mpesa/simulate/<int:pk>/', views.simulate_payment, name='simulate-payment'),
]