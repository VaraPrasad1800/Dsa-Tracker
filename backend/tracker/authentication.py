# """
# Authentication module for DSA Tracker backed by SimpleJWT.
# """
# from rest_framework_simplejwt.authentication import JWTAuthentication
# from rest_framework_simplejwt.tokens import RefreshToken as SimpleRefreshToken, UntypedToken


# def generate_jwt_token(user, token_type='access'):
#     """
#     Generate a SimpleJWT token for a user.

#     Returns a JWT string with payload containing user_id, token_type, exp, iat, jti.
#     """
#     refresh = SimpleRefreshToken.for_user(user)
#     if token_type == 'access':
#         return str(refresh.access_token)
#     return str(refresh)


# def generate_jwt_tokens(user):
#     """
#     Generate a pair of SimpleJWT access + refresh tokens for a user.
#     """
#     refresh = SimpleRefreshToken.for_user(user)
#     return {
#         'access': str(refresh.access_token),
#         'refresh': str(refresh),
#     }


# def decode_jwt_token(token):
#     """Decode and validate a SimpleJWT token, returning the payload or raising."""
#     untyped = UntypedToken(token)
#     return untyped.payload
