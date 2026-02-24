from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from marketplace.models import SavedPaymentMethod
from marketplace.api.serializers import SavedPaymentMethodSerializer
from marketplace.api.permissions import IsClient

@api_view(["GET"])
@permission_classes([IsAuthenticated, IsClient])
def list_saved_payments(request):
    # jerwin code:
    payments = SavedPaymentMethod.objects.filter(client=request.user).order_by("-is_default", "-created_at")
    serializer = SavedPaymentMethodSerializer(payments, many=True)
    return Response(serializer.data)
    # jerwin code end

@api_view(["POST"])
@permission_classes([IsAuthenticated, IsClient])
def create_saved_payment(request):
    # jerwin code:
    serializer = SavedPaymentMethodSerializer(data=request.data)
    if serializer.is_valid():
        is_default = serializer.validated_data.get("is_default", False)
        
        if is_default:
            SavedPaymentMethod.objects.filter(client=request.user, is_default=True).update(is_default=False)
        elif not SavedPaymentMethod.objects.filter(client=request.user).exists():
            # Force first payment to be default
            serializer.validated_data["is_default"] = True
            
        serializer.save(client=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    # jerwin code end

@api_view(["PATCH", "PUT"])
@permission_classes([IsAuthenticated, IsClient])
def update_saved_payment(request, payment_id):
    # jerwin code:
    try:
        payment = SavedPaymentMethod.objects.get(id=payment_id, client=request.user)
    except SavedPaymentMethod.DoesNotExist:
        return Response({"error": "Payment method not found"}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = SavedPaymentMethodSerializer(payment, data=request.data, partial=True)
    if serializer.is_valid():
        is_default = serializer.validated_data.get("is_default", False)
        if is_default:
            SavedPaymentMethod.objects.filter(client=request.user, is_default=True).exclude(id=payment_id).update(is_default=False)
            
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    # jerwin code end

@api_view(["DELETE"])
@permission_classes([IsAuthenticated, IsClient])
def delete_saved_payment(request, payment_id):
    # jerwin code:
    try:
        payment = SavedPaymentMethod.objects.get(id=payment_id, client=request.user)
        was_default = payment.is_default
        payment.delete()
        
        if was_default:
            next_payment = SavedPaymentMethod.objects.filter(client=request.user).first()
            if next_payment:
                next_payment.is_default = True
                next_payment.save()
                
        return Response(status=status.HTTP_204_NO_CONTENT)
    except SavedPaymentMethod.DoesNotExist:
        return Response({"error": "Payment method not found"}, status=status.HTTP_404_NOT_FOUND)
    # jerwin code end
