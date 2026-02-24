from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
from django.utils.html import strip_tags

def send_password_reset_email(to_email, otp):
    """
    Send password reset OTP email
    """
    subject = "Microgenesis - Password Reset OTP"
    
    # HTML email template
    html_message = render_to_string('emails/password_reset.html', {
        'otp': otp,
        'email': to_email,
        'expiry_minutes': 10
    })
    
    plain_message = strip_tags(html_message)
    
    try:
        send_mail(
            subject=subject,
            message=plain_message,
            html_message=html_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[to_email],
            fail_silently=False,
        )
        return True
    except Exception as e:
        print(f"Email sending failed: {e}")
        return False


def send_password_changed_email(to_email):
    """
    Send confirmation email when password is changed
    """
    subject = "Microgenesis - Password Changed Successfully"
    
    html_message = render_to_string('emails/password_changed.html', {
        'email': to_email,
    })
    
    plain_message = strip_tags(html_message)
    
    try:
        send_mail(
            subject=subject,
            message=plain_message,
            html_message=html_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[to_email],
            fail_silently=False,
        )
        return True
    except Exception as e:
        print(f"Confirmation email failed: {e}")
        return False