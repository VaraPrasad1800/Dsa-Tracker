from datetime import timedelta
from django.test import TestCase
from django.utils import timezone
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken, BlacklistedToken
from rest_framework_simplejwt.tokens import RefreshToken as SimpleRefreshToken
from tracker.models import UserProfile
from tracker.authentication import decode_jwt_token, generate_jwt_token
from tracker.tasks import cleanup_expired_tokens

User = get_user_model()


class JwtRevocationTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='jwt_user',
            email='jwt_user@example.com',
            password='Password123!'
        )
        UserProfile.objects.create(user=self.user, is_email_verified=True)
        self.client = APIClient()

    def test_login_creates_refresh_token_record(self):
        res = self.client.post('/api/auth/login/', {
            'username': 'jwt_user',
            'password': 'Password123!'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        refresh_token = res.data['refresh_token']
        self.assertTrue(refresh_token)

        record = OutstandingToken.objects.filter(token=refresh_token).first()
        self.assertIsNotNone(record)
        self.assertEqual(record.user, self.user)
        self.assertFalse(BlacklistedToken.objects.filter(token=record).exists())

    def test_refresh_with_valid_token_rotates_and_revokes_old(self):
        # 1. Login
        res_login = self.client.post('/api/auth/login/', {
            'username': 'jwt_user',
            'password': 'Password123!'
        }, format='json')
        old_refresh = res_login.data['refresh_token']

        # 2. Refresh
        res_refresh = self.client.post('/api/auth/refresh-token/', {
            'refresh_token': old_refresh
        }, format='json')
        self.assertEqual(res_refresh.status_code, status.HTTP_200_OK)
        new_refresh = res_refresh.data['refresh_token']
        self.assertNotEqual(old_refresh, new_refresh)

        # 3. Old token should be marked blacklisted
        old_record = OutstandingToken.objects.get(token=old_refresh)
        self.assertTrue(BlacklistedToken.objects.filter(token=old_record).exists())

        # 4. New token should be active and outstanding
        new_record = OutstandingToken.objects.get(token=new_refresh)
        self.assertFalse(BlacklistedToken.objects.filter(token=new_record).exists())

    def test_refresh_with_revoked_token_fails_with_401(self):
        # 1. Login
        res_login = self.client.post('/api/auth/login/', {
            'username': 'jwt_user',
            'password': 'Password123!'
        }, format='json')
        refresh = res_login.data['refresh_token']

        # 2. Manually blacklist token
        SimpleRefreshToken(refresh).blacklist()

        # 3. Attempt refresh
        res = self.client.post('/api/auth/refresh-token/', {
            'refresh_token': refresh
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn('revoked', res.data.get('error', '').lower())

    def test_logout_revokes_token(self):
        # 1. Login
        res_login = self.client.post('/api/auth/login/', {
            'username': 'jwt_user',
            'password': 'Password123!'
        }, format='json')
        refresh = res_login.data['refresh_token']

        # 2. Call logout
        res_logout = self.client.post('/api/auth/logout/', {
            'refresh_token': refresh
        }, format='json')
        self.assertEqual(res_logout.status_code, status.HTTP_200_OK)
        self.assertEqual(res_logout.data.get('message'), 'Logged out successfully.')

        # 3. Verify record in DB is blacklisted
        record = OutstandingToken.objects.get(token=refresh)
        self.assertTrue(BlacklistedToken.objects.filter(token=record).exists())

        # 4. Refresh token should no longer work
        res_refresh = self.client.post('/api/auth/refresh-token/', {
            'refresh_token': refresh
        }, format='json')
        self.assertEqual(res_refresh.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_access_token_expires_in_one_hour(self):
        token = generate_jwt_token(self.user, token_type='access')
        payload = decode_jwt_token(token)
        diff_seconds = payload['exp'] - payload['iat']
        self.assertEqual(diff_seconds, 3600)

    def test_cleanup_expired_tokens_task(self):
        # Create an expired token from 35 days ago
        old_time = timezone.now() - timedelta(days=35)
        expired_token = OutstandingToken.objects.create(
            user=self.user,
            jti='expired_jti_123',
            token='expired_token_123',
            created_at=old_time,
            expires_at=old_time,
        )
        BlacklistedToken.objects.create(token=expired_token)

        # Create an active fresh token
        OutstandingToken.objects.create(
            user=self.user,
            jti='active_jti_456',
            token='active_token_456',
            created_at=timezone.now(),
            expires_at=timezone.now() + timedelta(days=7),
        )

        result = cleanup_expired_tokens()
        self.assertIn('Flushed', result)
        self.assertFalse(OutstandingToken.objects.filter(token='expired_token_123').exists())
        self.assertTrue(OutstandingToken.objects.filter(token='active_token_456').exists())
