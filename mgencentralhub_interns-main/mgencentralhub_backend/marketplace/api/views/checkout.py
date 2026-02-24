# marketplace/views/checkout.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.db import transaction
from decimal import Decimal
import uuid

from marketplace.models import Cart, Order, OrderItem, OrderAddress, Product
from marketplace.api.permissions import IsClient


def generate_order_number():
    return f"ORD-{uuid.uuid4().hex[:10].upper()}"


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsClient])
@transaction.atomic
def checkout(request):
    cart = Cart.objects.filter(client=request.user, status="active").first()

    if not cart or not cart.items.exists():
        return Response({"error": "Cart is empty"}, status=400)

    data = request.data
    shipping = data.get("shipping")

    subtotal = sum(i.price_snapshot * i.quantity for i in cart.items.all())
    tax = subtotal * Decimal("0.10")
    shipping_fee = Decimal("0.00")
    total = subtotal + tax + shipping_fee

    # Create the order
    order = Order.objects.create(
        client=request.user,
        order_number=generate_order_number(),
        status="processing",
        payment_status="paid",
        subtotal=subtotal,
        tax=tax,
        shipping=shipping_fee,
        total_amount=total,
        payment_method=data.get("payment_method", "Card"),
    )

    # Create order items and reduce stock
    for item in cart.items.all():
        # Reduce product stock
        product = item.product
        
        # Check if enough stock is available
        if product.stock < item.quantity:
            # Rollback transaction (using @transaction.atomic)
            return Response(
                {"error": f"Not enough stock for {product.name}. Available: {product.stock}, Requested: {item.quantity}"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Reduce the stock
        product.stock -= item.quantity
        
        # Update in_stock status if stock reaches 0
        if product.stock == 0:
            product.in_stock = False
        
        product.save()
        
        # Create order item
        OrderItem.objects.create(
            order=order,
            product=product,
            name_snapshot=product.name,
            price_snapshot=item.price_snapshot,
            quantity=item.quantity,
            image_snapshot=product.image,
            category_snapshot=product.category,
        )

    # Create shipping address
    if shipping:
        OrderAddress.objects.create(order=order, **shipping)

    # Mark cart as checked out
    cart.status = "checked_out"
    cart.save()

    return Response(
        {"order_id": str(order.id), "order_number": order.order_number},
        status=status.HTTP_201_CREATED
    )