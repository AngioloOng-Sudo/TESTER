# exceptions.py
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
from django.db import IntegrityError
import logging

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Custom exception handler that ensures all errors return JSON responses,
    including database integrity errors that would normally return HTML.
    """
    # Call REST framework's default exception handler first
    response = exception_handler(exc, context)

    # If DRF handled it, return that response
    if response is not None:
        return response

    # Handle IntegrityError (database unique constraint violations)
    if isinstance(exc, IntegrityError):
        error_message = str(exc)
        logger.error(f"IntegrityError: {error_message}")

        # Parse the error to provide user-friendly messages
        if 'email' in error_message.lower():
            return Response(
                {'email': ['This email already exists.']},
                status=status.HTTP_400_BAD_REQUEST
            )
        elif 'employee_id' in error_message.lower():
            return Response(
                {'employee_id': ['This Employee ID already exists.']},
                status=status.HTTP_400_BAD_REQUEST
            )
        else:
            return Response(
                {'detail': 'A database constraint violation occurred. Please check your input.'},
                status=status.HTTP_400_BAD_REQUEST
            )

    # For any other unhandled exceptions, return a generic error
    logger.error(f"Unhandled exception: {type(exc).__name__}: {str(exc)}")
    return Response(
        {'detail': 'An unexpected error occurred. Please try again.'},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
    )
