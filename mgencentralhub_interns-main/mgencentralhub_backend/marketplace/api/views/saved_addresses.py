from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from marketplace.models import SavedAddress
from marketplace.api.serializers import SavedAddressSerializer
from marketplace.api.permissions import IsClient

@api_view(["GET"])
@permission_classes([IsAuthenticated, IsClient])
def list_saved_addresses(request):
    # jerwin code:
    addresses = SavedAddress.objects.filter(client=request.user).order_by("-is_default", "-created_at")
    serializer = SavedAddressSerializer(addresses, many=True)
    return Response(serializer.data)
    # jerwin code end

@api_view(["POST"])
@permission_classes([IsAuthenticated, IsClient])
def create_saved_address(request):
    # jerwin code:
    serializer = SavedAddressSerializer(data=request.data)
    if serializer.is_valid():
        is_default = serializer.validated_data.get("is_default", False)
        
        if is_default:
            SavedAddress.objects.filter(client=request.user, is_default=True).update(is_default=False)
        elif not SavedAddress.objects.filter(client=request.user).exists():
            # Force first address to be default
            serializer.validated_data["is_default"] = True
            
        serializer.save(client=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    # jerwin code end

@api_view(["PATCH", "PUT"])
@permission_classes([IsAuthenticated, IsClient])
def update_saved_address(request, address_id):
    # jerwin code:
    try:
        address = SavedAddress.objects.get(id=address_id, client=request.user)
    except SavedAddress.DoesNotExist:
        return Response({"error": "Address not found"}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = SavedAddressSerializer(address, data=request.data, partial=True)
    if serializer.is_valid():
        is_default = serializer.validated_data.get("is_default", False)
        if is_default:
            SavedAddress.objects.filter(client=request.user, is_default=True).exclude(id=address_id).update(is_default=False)
            
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    # jerwin code end

@api_view(["DELETE"])
@permission_classes([IsAuthenticated, IsClient])
def delete_saved_address(request, address_id):
    # jerwin code:
    try:
        address = SavedAddress.objects.get(id=address_id, client=request.user)
        # If we're deleting the default address, make another one default if possible
        was_default = address.is_default
        address.delete()
        
        if was_default:
            next_address = SavedAddress.objects.filter(client=request.user).first()
            if next_address:
                next_address.is_default = True
                next_address.save()
                
        return Response(status=status.HTTP_204_NO_CONTENT)
    except SavedAddress.DoesNotExist:
        return Response({"error": "Address not found"}, status=status.HTTP_404_NOT_FOUND)
    # jerwin code end
