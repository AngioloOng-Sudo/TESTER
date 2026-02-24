# marketplace/models.py
import uuid
from django.db import models
from accounts.models import Client

# =====================================================
# CATEGORIES
# =====================================================

# ✅ NEW MODEL (STEP 1: Add real Category model)
class Category(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name_plural = "Categories"


# =====================================================
# PRODUCTS
# =====================================================

# ✅ KEEP THIS TEMPORARILY for backward compatibility with existing data
#    But it will no longer be used by the Product model
class ProductCategory(models.TextChoices):
    CYBERSECURITY = "Cybersecurity", "Cybersecurity"
    CLOUD_SERVERS = "Cloud & Servers", "Cloud & Servers"
    NETWORKING = "Networking", "Networking"
    SOFTWARE_SOLUTIONS = "Software Solutions", "Software Solutions"
    HARDWARE_DEVICES = "Hardware / Devices", "Hardware / Devices"
    TRAINING_CERTIFICATION = "Training & Certification", "Training & Certification"
    INFRASTRUCTURE = "Infrastructure", "Infrastructure"
    BUSINESS_PACKAGES = "Business Packages", "Business Packages"


class Product(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)

    # ✅ STEP 1: Remove enum choices (NO DATA LOSS)
    # Keep as CharField to preserve existing data, but remove choices restriction
    # This will be migrated to ForeignKey in Phase 2
    category = models.CharField(max_length=100)

    price = models.DecimalField(max_digits=10, decimal_places=2)

    image = models.URLField(blank=True)

    tags = models.JSONField(default=list, blank=True)
    features = models.JSONField(default=list, blank=True)

    featured = models.BooleanField(default=False)
    in_stock = models.BooleanField(default=True)
    stock = models.PositiveIntegerField(default=0)

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # ✅ Optional: Add ForeignKey for future migration (Phase 2)
    # category_new = models.ForeignKey(
    #     Category,
    #     on_delete=models.SET_NULL,
    #     null=True,
    #     blank=True,
    #     related_name="products"
    # )

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if self.stock == 0:
            self.in_stock = False
        super().save(*args, **kwargs)


# =====================================================
# CART
# =====================================================

class Cart(models.Model):
    STATUS = (
        ("active", "Active"),
        ("checked_out", "Checked Out"),
    )

    client = models.ForeignKey(
        Client,
        on_delete=models.CASCADE,
        related_name="carts",
        null=True,
        blank=True
    )

    status = models.CharField(max_length=20, choices=STATUS, default="active")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)

    quantity = models.PositiveIntegerField(default=1)
    price_snapshot = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        unique_together = ("cart", "product")


# =====================================================
# ORDERS
# =====================================================

class Order(models.Model):
    STATUS = (
        ("pending", "Pending"),
        ("processing", "Processing"),
        ("shipped", "Shipped"),
        ("delivered", "Delivered"),
        ("cancelled", "Cancelled"),
        ("refunded", "Refunded"),
    )

    PAYMENT_STATUS = (
        ("pending", "Pending"),
        ("paid", "Paid"),
        ("failed", "Failed"),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    client = models.ForeignKey(
        Client,
        on_delete=models.CASCADE,
        related_name="orders",
        null=True,
        blank=True
    )

    order_number = models.CharField(max_length=50, unique=True)

    status = models.CharField(max_length=20, choices=STATUS, default="pending")
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS, default="pending")

    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    tax = models.DecimalField(max_digits=10, decimal_places=2)
    shipping = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)

    payment_method = models.CharField(max_length=100, blank=True)
    tracking_number = models.CharField(max_length=100, blank=True, null=True)
    estimated_delivery = models.DateField(blank=True, null=True)
    delivered_date = models.DateField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True)

    name_snapshot = models.CharField(max_length=200)
    price_snapshot = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField()
    image_snapshot = models.URLField(blank=True)
    category_snapshot = models.CharField(max_length=100, blank=True)


class OrderAddress(models.Model):
    order = models.OneToOneField(Order, related_name="shipping_address", on_delete=models.CASCADE)

    name = models.CharField(max_length=150)
    # jerwin code:
    company = models.CharField(max_length=150, blank=True, null=True)
    # jerwin code end
    street = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    zip_code = models.CharField(max_length=20)
    country = models.CharField(max_length=100)
    phone = models.CharField(max_length=30)
    email = models.EmailField()


# =====================================================
# SAVED ADDRESSES
# =====================================================

class SavedAddress(models.Model):
    # jerwin code:
    client = models.ForeignKey(
        Client, 
        on_delete=models.CASCADE, 
        related_name="saved_addresses"
    )
    name = models.CharField(max_length=150)
    company = models.CharField(max_length=150, blank=True, null=True)
    street = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    zip_code = models.CharField(max_length=20)
    country = models.CharField(max_length=100)
    phone = models.CharField(max_length=30)
    email = models.EmailField()
    
    is_default = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} - {self.street}, {self.city}"

    class Meta:
        verbose_name_plural = "Saved Addresses"
    # jerwin code end


# jerwin code:
class SavedPaymentMethod(models.Model):
    client = models.ForeignKey(
        Client, 
        on_delete=models.CASCADE, 
        related_name="saved_payments"
    )
    
    PAYMENT_TYPES = [
        ('card', 'Credit/Debit Card'),
        ('bank_transfer', 'Bank Transfer'),
    ]
    payment_type = models.CharField(max_length=20, choices=PAYMENT_TYPES, default='card')
    
    # For cards (Sensitive info like full number/CVV is NEVER stored)
    brand = models.CharField(max_length=50, blank=True, null=True) # e.g., Visa, Mastercard
    last_4 = models.CharField(max_length=4, blank=True, null=True)
    expiry_month = models.IntegerField(blank=True, null=True)
    expiry_year = models.IntegerField(blank=True, null=True)
    
    # For bank transfers or other details
    provider_name = models.CharField(max_length=100, blank=True, null=True)
    
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        if self.payment_type == 'card':
            return f"{self.brand} ending in {self.last_4}"
        return f"{self.payment_type} - {self.provider_name}"

    class Meta:
        verbose_name_plural = "Saved Payment Methods"
# jerwin code end