from django.test import TestCase
from django.urls import resolve


class AccountURLTests(TestCase):
    def test_auth_routes_resolve(self):
        self.assertEqual(resolve('/api/auth/register/').url_name, 'register')
        self.assertEqual(resolve('/api/auth/login/').url_name, 'login')
        self.assertEqual(resolve('/api/auth/me/').url_name, 'me')
