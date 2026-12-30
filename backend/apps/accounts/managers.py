from django.contrib.auth.base_user import BaseUserManager


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email: str, full_name: str, password: str | None, **extra_fields):
        if not email:
            raise ValueError('An email address is required.')
        if not full_name or not full_name.strip():
            raise ValueError('Full name is required.')

        normalized_email = self.normalize_email(email).strip().lower()
        user = self.model(
            email=normalized_email,
            full_name=full_name.strip(),
            **extra_fields,
        )
        if not password:
            raise ValueError('A password is required.')
        user.set_password(password)
        user.full_clean()
        user.save(using=self._db)
        return user

    def create_user(self, email: str, full_name: str, password: str | None = None, **extra_fields):
        extra_fields.setdefault('role', self.model.Role.USER)
        extra_fields.setdefault('is_staff', False)
        extra_fields.setdefault('is_superuser', False)
        # Never allow normal registration helper to create admins
        if extra_fields.get('role') != self.model.Role.USER:
            raise ValueError('create_user can only assign the USER role.')
        return self._create_user(email=email, full_name=full_name, password=password, **extra_fields)

    def create_admin(self, email: str, full_name: str, password: str | None = None, **extra_fields):
        extra_fields['role'] = self.model.Role.ADMIN
        extra_fields['is_staff'] = True
        extra_fields['is_superuser'] = True
        extra_fields['is_active'] = True
        return self._create_user(email=email, full_name=full_name, password=password, **extra_fields)

    def create_superuser(self, email: str, full_name: str, password: str | None = None, **extra_fields):
        return self.create_admin(email=email, full_name=full_name, password=password, **extra_fields)

