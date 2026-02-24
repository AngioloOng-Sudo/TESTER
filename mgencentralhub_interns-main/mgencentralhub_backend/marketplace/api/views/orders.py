from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from marketplace.models import Order
from marketplace.api.permissions import IsClient
from ..serializers import OrderSerializer


@api_view(["GET"])
@permission_classes([IsAuthenticated, IsClient])
def list_orders(request):
    orders = Order.objects.filter(client=request.user).order_by("-created_at")
    return Response(OrderSerializer(orders, many=True).data)


@api_view(["GET"])
@permission_classes([IsAuthenticated, IsClient])
def order_detail(request, order_id):
    order = Order.objects.get(id=order_id, client=request.user)
    return Response(OrderSerializer(order).data)
