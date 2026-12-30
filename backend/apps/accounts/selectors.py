from .models import User


def get_user_by_email(email: str) -> User | None:
    normalized = email.strip().lower()
    return User.objects.filter(email=normalized).first()


def email_exists(email: str) -> bool:
    normalized = email.strip().lower()
    return User.objects.filter(email=normalized).exists()

