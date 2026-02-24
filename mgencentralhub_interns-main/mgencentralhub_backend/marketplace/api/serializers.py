# marketplace/serializers.py
from rest_framework import serializers
from marketplace.models import Cart, CartItem, Product, Category
from marketplace.models import Order, OrderItem, OrderAddress, SavedAddress, SavedPaymentMethod

# =====================================================
# CATEGORY SERIALIZERS (PHASE 3)
# =====================================================

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "description", "is_active", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]
    
    def validate_name(self, value):
        """Ensure category name is unique (case-insensitive check)"""
        queryset = Category.objects.filter(name__iexact=value)
        
        if self.instance:  # Update operation
            queryset = queryset.exclude(id=self.instance.id)
        
        if queryset.exists():
            raise serializers.ValidationError("A category with this name already exists.")
        return value
    
    def validate(self, data):
        """Additional validation for the entire category"""
        # You can add any cross-field validation here
        return data


class CategoryMiniSerializer(serializers.ModelSerializer):
    """Lightweight serializer for dropdowns or lists"""
    class Meta:
        model = Category
        fields = ["id", "name"]


# =====================================================
# PRODUCT SERIALIZERS
# =====================================================

class ProductSerializer(serializers.ModelSerializer):
    inStock = serializers.BooleanField(source="in_stock", read_only=True)
    
    # OPTIONAL: Add category details instead of just the string
    # category_detail = CategoryMiniSerializer(source="category", read_only=True)
    # category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all(), write_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "description",
            "category",  # Still a CharField for now
            # "category_detail",  # Optional: for detailed view
            # "category",  # Optional: for write operations when using ForeignKey
            "price",
            "tags",
            "features",
            "image",
            "featured",
            "in_stock",
            "inStock",
            "stock",
            "is_active",
            "created_at",
        ]
    
    # Optional: Add validation for category when you migrate to ForeignKey
    # def validate_category(self, value):
    #     if not Category.objects.filter(id=value).exists():
    #         raise serializers.ValidationError("Invalid category ID.")
    #     return value


class ProductMiniSerializer(serializers.ModelSerializer):
    inStock = serializers.BooleanField(source='in_stock')
    
    class Meta:
        model = Product
        fields = ["id", "name", "price", "image", "category", "in_stock", "inStock", "stock"]


class ProductWithCategorySerializer(ProductSerializer):
    """Extended product serializer with full category details"""
    # This will be useful when you want to show full category info with products
    category_detail = CategorySerializer(source="category", read_only=True)
    
    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields + ["category_detail"]


# =====================================================
# CART SERIALIZERS
# =====================================================

class CartItemDetailSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    class Meta:
        model = CartItem
        fields = ["id", "product", "quantity", "price_snapshot"]


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductMiniSerializer(read_only=True)

    class Meta:
        model = CartItem
        fields = ["id", "product", "quantity", "price_snapshot"]


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)

    class Meta:
        model = Cart
        fields = ["id", "status", "items", "created_at", "updated_at"]


# =====================================================
# ORDER SERIALIZERS
# =====================================================

class OrderItemDetailSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='name_snapshot')
    product_price = serializers.DecimalField(
        source='price_snapshot', 
        max_digits=10, 
        decimal_places=2
    )
    product_image = serializers.URLField(source='image_snapshot')
    product_category = serializers.CharField(source='category_snapshot')

    class Meta:
        model = OrderItem
        fields = [
            "id", "product", "quantity", "product_name", 
            "product_price", "product_image", "product_category"
        ]


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = "__all__"


class OrderAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderAddress
        exclude = ["id"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    shipping_address = OrderAddressSerializer(read_only=True)

    class Meta:
        model = Order
        fields = "__all__"


# =====================================================
# SAVED ADDRESSES & PAYMENTS
# =====================================================

class SavedAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedAddress
        fields = [
            "id", "client", "name", "company", "street", "city", 
            "state", "zip_code", "country", "phone", "email", "is_default"
        ]
        read_only_fields = ["client"]


class SavedPaymentMethodSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedPaymentMethod
        fields = [
            "id", "client", "payment_type", "brand", "last_4", 
            "expiry_month", "expiry_year", "provider_name", "is_default"
        ]
        read_only_fields = ["client"]