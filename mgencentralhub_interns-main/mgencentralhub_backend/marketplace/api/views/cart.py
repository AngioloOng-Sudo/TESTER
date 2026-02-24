# marketplace/views/cart.py (add stock validation)
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from marketplace.models import Cart, CartItem, Product
from marketplace.api.permissions import IsClient
from ..serializers import CartSerializer


def get_active_cart(user):
    cart, _ = Cart.objects.get_or_create(client=user, status="active")
    return cart


@api_view(["GET"])
@permission_classes([IsAuthenticated, IsClient])
def get_cart(request):
    cart = get_active_cart(request.user)
    return Response(CartSerializer(cart).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsClient])
def add_to_cart(request):
    product_id = request.data.get("product_id")
    qty = int(request.data.get("quantity", 1))

    try:
        product = Product.objects.get(id=product_id, is_active=True)
    except Product.DoesNotExist:
        return Response(
            {"error": "Product not found or unavailable"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Check stock availability
    if not product.in_stock:
        return Response(
            {"error": "Product is out of stock"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Optional: Check if requested quantity exceeds available stock
    if qty > product.stock:
        return Response(
            {"error": f"Only {product.stock} items available in stock"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    cart = get_active_cart(request.user)
    
    # Check if item already exists in cart
    existing_item = CartItem.objects.filter(cart=cart, product=product).first()
    
    if existing_item:
        # Check if adding more would exceed stock
        total_quantity = existing_item.quantity + qty
        if total_quantity > product.stock:
            return Response(
                {"error": f"Cannot add more than {product.stock} items total"},
                status=status.HTTP_400_BAD_REQUEST
            )
        existing_item.quantity = total_quantity
        existing_item.save()
    else:
        # Create new cart item
        CartItem.objects.create(
            cart=cart,
            product=product,
            quantity=qty,
            price_snapshot=product.price
        )
    
    return Response(CartSerializer(cart).data, status=status.HTTP_201_CREATED)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated, IsClient])
def update_cart_item(request, item_id):
    try:
        item = CartItem.objects.get(id=item_id, cart__client=request.user)
        new_quantity = int(request.data.get("quantity", 1))
        
        # Validate quantity
        if new_quantity < 1:
            return Response(
                {"error": "Quantity must be at least 1"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check stock availability
        if new_quantity > item.product.stock:
            return Response(
                {"error": f"Only {item.product.stock} items available in stock"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        item.quantity = new_quantity
        item.save()
        return Response({"success": True})
    
    except CartItem.DoesNotExist:
        return Response(
            {"error": "Cart item not found"},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(["DELETE"])
@permission_classes([IsAuthenticated, IsClient])
def remove_cart_item(request, item_id):
    try:
        CartItem.objects.get(id=item_id, cart__client=request.user).delete()
        return Response({"success": True})
    except CartItem.DoesNotExist:
        return Response(
            {"error": "Cart item not found"},
            status=status.HTTP_404_NOT_FOUND
        )