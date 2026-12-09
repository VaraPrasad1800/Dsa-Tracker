import os
import sys
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / '.env')

IS_TESTING = 'test' in sys.argv


SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY', 'django-insecure-dsa-tracker-local-dev-secret-key-replace-in-prod')

DEBUG = os.environ.get('DEBUG', 'True') == 'True'

ALLOWED_HOSTS = [h.strip() for h in os.environ.get('ALLOWED_HOSTS', '*').split(',') if h.strip()]

# Local security settings (plain HTTP for development)
SECURE_SSL_REDIRECT = False
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False
X_FRAME_OPTIONS = 'SAMEORIGIN'


INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Third party apps
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'drf_spectacular',
    'corsheaders',
    'django_filters',
    # Local apps
    'tracker',
]

MIDDLEWARE = [
    'tracker.middleware.RequestIDMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'core.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'core.wsgi.application'

# Database configuration: SQLite for local development
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Cache Configuration: Redis with LocMemCache fallback
# Explicitly controlled by USE_REDIS flag without blocking network startup probes
REDIS_URL = os.environ.get('REDIS_URL', '').strip()
use_redis_env = os.environ.get('USE_REDIS')
if use_redis_env is not None:
    use_redis = (use_redis_env.lower() in ('true', '1')) and bool(REDIS_URL) and not IS_TESTING
else:
    use_redis = (not DEBUG) and bool(REDIS_URL) and not IS_TESTING

if use_redis:
    CACHES = {
        'default': {
            'BACKEND': 'django.core.cache.backends.redis.RedisCache',
            'LOCATION': REDIS_URL,
            'TIMEOUT': 6 * 3600,  # 6 hours TTL per specification
        }
    }
else:
    CACHES = {
        'default': {
            'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
            'LOCATION': 'dsa-tracker-local-cache',
            'TIMEOUT': 6 * 3600,
        }
    }

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# ---------------------------------------------------------------------------
# CORS & CSRF
# ---------------------------------------------------------------------------
# Production: set CORS_ALLOWED_ORIGINS to a comma-separated list of allowed
# frontend origins, e.g. CORS_ALLOWED_ORIGINS=https://your-app.vercel.app
#
# Development: leave unset → CORS_ALLOW_ALL_ORIGINS = True (safe locally).
# ---------------------------------------------------------------------------
CORS_ALLOW_CREDENTIALS = True

_cors_origins_env = os.environ.get('CORS_ALLOWED_ORIGINS', '').strip()
if _cors_origins_env:
    CORS_ALLOW_ALL_ORIGINS = False
    CORS_ALLOWED_ORIGINS = [o.strip() for o in _cors_origins_env.split(',') if o.strip()]
else:
    CORS_ALLOW_ALL_ORIGINS = True  # dev fallback — always set in production
    CORS_ALLOWED_ORIGINS = [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ]

_csrf_origins_env = os.environ.get('CSRF_TRUSTED_ORIGINS', '').strip()
if _csrf_origins_env:
    CSRF_TRUSTED_ORIGINS = [o.strip() for o in _csrf_origins_env.split(',') if o.strip()]
else:
    CSRF_TRUSTED_ORIGINS = [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ]

# Django REST Framework
REST_FRAMEWORK = {
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_FILTER_BACKENDS': [
        'django_filters.rest_framework.DjangoFilterBackend',
        'rest_framework.filters.SearchFilter',
        'rest_framework.filters.OrderingFilter',
    ],
    'DEFAULT_AUTHENTICATION_CLASSES': [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
        'rest_framework.authentication.SessionAuthentication',
        'rest_framework.authentication.BasicAuthentication',
    ],
    'DEFAULT_THROTTLE_CLASSES': [] if (DEBUG or IS_TESTING) else [
        'rest_framework.throttling.UserRateThrottle',
    ],
    'DEFAULT_THROTTLE_RATES': {
        'user': os.environ.get('DRF_USER_THROTTLE_RATE', '2000/hour' if DEBUG else '600/hour'),
    },
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
}

# OpenAPI / Swagger Documentation
SPECTACULAR_SETTINGS = {
    'TITLE': 'DSA Tracker API',
    'DESCRIPTION': 'Production-grade API for DSA Tracker — algorithmic problem bank, Leitner spaced repetition, and behavioral analytics.',
    'VERSION': 'v1.0.0',
    'SERVE_INCLUDE_SCHEMA': False,
    'COMPONENT_SPLIT_REQUEST': True,
}

# JWT Configuration
JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', SECRET_KEY)
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = int(os.environ.get('JWT_EXPIRATION_HOURS', '1'))
JWT_REFRESH_EXPIRATION_HOURS = int(os.environ.get('JWT_REFRESH_EXPIRATION_HOURS', '168'))  # 7 days

# ---------------------------------------------------------------------------
# Logging Configuration
# ---------------------------------------------------------------------------
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '[%(asctime)s] %(levelname)s %(name)s: %(message)s'
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'formatter': 'verbose',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': 'INFO',
    },
    'loggers': {
        'tracker': {
            'handlers': ['console'],
            'level': 'INFO',
            'propagate': False,
        },
    },
}

# Email configuration (SMTP, SendGrid in production, or console fallback for dev/test)
# Priority when EMAIL_BACKEND is not explicitly set:
#   1. SMTP when EMAIL_HOST / EMAIL_HOST_USER / EMAIL_HOST_PASSWORD are configured
#   2. SendGrid when SENDGRID_API_KEY is configured
#   3. Console backend in DEBUG mode (or SendGridBackend in DEBUG=False)
SENDGRID_API_KEY = os.environ.get('SENDGRID_API_KEY', '').strip()
EMAIL_HOST = os.environ.get('EMAIL_HOST', '').strip()
EMAIL_PORT = int(os.environ.get('EMAIL_PORT', '587'))
EMAIL_HOST_USER = os.environ.get('EMAIL_HOST_USER', '').strip()
EMAIL_HOST_PASSWORD = os.environ.get('EMAIL_HOST_PASSWORD', '').strip()
EMAIL_USE_TLS = os.environ.get('EMAIL_USE_TLS', 'True').lower() in ('true', '1', 'yes')
EMAIL_USE_SSL = os.environ.get('EMAIL_USE_SSL', 'False').lower() in ('true', '1', 'yes')
EMAIL_TIMEOUT = int(os.environ.get('EMAIL_TIMEOUT', '10'))

if EMAIL_USE_SSL and 'EMAIL_USE_TLS' not in os.environ:
    EMAIL_USE_TLS = False

EMAIL_BACKEND = os.environ.get('EMAIL_BACKEND', '').strip()
if not EMAIL_BACKEND:
    if EMAIL_HOST or EMAIL_HOST_USER or EMAIL_HOST_PASSWORD:
        EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
        if not EMAIL_HOST:
            EMAIL_HOST = 'smtp.gmail.com'
    elif not DEBUG:
        # In production, NEVER silently fall back to console backend
        EMAIL_BACKEND = 'tracker.email_backends.SendGridBackend'
    else:
        EMAIL_BACKEND = (
            'tracker.email_backends.SendGridBackend' if SENDGRID_API_KEY
            else 'django.core.mail.backends.console.EmailBackend'
        )

DEFAULT_FROM_EMAIL = os.environ.get(
    'DEFAULT_FROM_EMAIL',
    EMAIL_HOST_USER or 'DSA Tracker <no-reply@dsatracker.app>',
)

# Verification / reset token expiry (hours)
EMAIL_VERIFICATION_EXPIRY_HOURS = int(os.environ.get('EMAIL_VERIFICATION_EXPIRY_HOURS', '24'))
PASSWORD_RESET_EXPIRY_HOURS = int(os.environ.get('PASSWORD_RESET_EXPIRY_HOURS', '1'))

# Frontend URL used in verification / reset email links. Keep on one line, no trailing slash.
FRONTEND_URL = os.environ.get('FRONTEND_URL', 'http://localhost:5173').rstrip('/')

# Celery Configuration
CELERY_BROKER_URL = os.environ.get('CELERY_BROKER_URL', 'redis://localhost:6379/0')
CELERY_RESULT_BACKEND = os.environ.get('CELERY_RESULT_BACKEND', 'redis://localhost:6379/0')
CELERY_ACCEPT_CONTENT = ['json']
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'
CELERY_TIMEZONE = 'UTC'

celery_eager_env = os.environ.get('CELERY_ALWAYS_EAGER')
if celery_eager_env is not None:
    CELERY_TASK_ALWAYS_EAGER = (celery_eager_env.lower() in ('true', '1')) or IS_TESTING
else:
    CELERY_TASK_ALWAYS_EAGER = True if (IS_TESTING or DEBUG or not use_redis) else False

CELERY_TASK_IGNORE_RESULT = True
CELERY_TASK_PUBLISH_RETRY = False
CELERY_BROKER_CONNECTION_RETRY_ON_STARTUP = False
CELERY_BROKER_CONNECTION_TIMEOUT = 1.0

CELERY_BEAT_SCHEDULE = {
    'daily-review-digest': {
        'task': 'tracker.tasks.send_daily_review_digest',
        'schedule': 86400,  # daily
    },
    'refresh-analytics': {
        'task': 'tracker.tasks.refresh_user_analytics',
        'schedule': 86400,  # daily
    },
    'check-challenge-deadlines': {
        'task': 'tracker.tasks.check_challenge_deadlines',
        'schedule': 300,  # every 5 minutes
    },
    'send-challenge-expiry-reminders': {
        'task': 'tracker.tasks.send_challenge_expiry_reminders',
        'schedule': 300,  # every 5 minutes
    },
    'reset-weekly-points': {
        'task': 'tracker.tasks.reset_weekly_points',
        'schedule': 604800,  # every 7 days (Monday UTC via crontab ideally)
    },
    'seed-achievements': {
        'task': 'tracker.tasks.seed_achievements',
        'schedule': 86400,  # daily — idempotent, ensures new achievements are always present
    },
}

# Logging configuration with request_id support
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'filters': {
        'request_id': {
            '()': 'tracker.middleware.RequestIDFilter',
        },
    },
    'formatters': {
        'standard': {
            'format': '%(asctime)s [%(levelname)s] [%(request_id)s] %(name)s: %(message)s',
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'filters': ['request_id'],
            'formatter': 'standard',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': os.environ.get('DJANGO_LOG_LEVEL', 'INFO'),
    },
}

# Sentry error tracking & APM (initialized only if SENTRY_DSN is provided)
SENTRY_DSN = os.environ.get('SENTRY_DSN', '').strip()
if SENTRY_DSN:
    import sentry_sdk
    from sentry_sdk.integrations.django import DjangoIntegration
    from sentry_sdk.integrations.celery import CeleryIntegration
    from sentry_sdk.integrations.redis import RedisIntegration

    sentry_sdk.init(
        dsn=SENTRY_DSN,
        integrations=[
            DjangoIntegration(),
            CeleryIntegration(),
            RedisIntegration(),
        ],
        traces_sample_rate=float(os.environ.get('SENTRY_TRACES_SAMPLE_RATE', '0.1' if not DEBUG else '0.0')),
        send_default_pii=False,
        environment=os.environ.get('DJANGO_ENV', 'production' if not DEBUG else 'development'),
    )


from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=int(os.environ.get('JWT_EXPIRATION_HOURS', '1'))),
    'REFRESH_TOKEN_LIFETIME': timedelta(hours=int(os.environ.get('JWT_REFRESH_EXPIRATION_HOURS', '168'))),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': False,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': os.environ.get('JWT_SECRET_KEY', SECRET_KEY),
    'AUTH_HEADER_TYPES': ('Bearer',),
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
    'AUTH_TOKEN_CLASSES': ('rest_framework_simplejwt.tokens.AccessToken',),
    'TOKEN_TYPE_CLAIM': 'token_type',
}