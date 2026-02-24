# marketplace/views/category.py
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, IsAdminUser

from marketplace.models import Category
from marketplace.api.serializers import CategorySerializer


@api_view(["GET"])
def list_categories(request):
    """
    List all active categories
    Optional query parameters:
    - include_inactive: Include inactive categories (admin only)
    - search: Search categories by name
    """
    # Check if user wants to include inactive categories (admin only)
    include_inactive = request.query_params.get('include_inactive', '').lower() == 'true'
    
    if include_inactive and request.user.is_authenticated and request.user.is_staff:
        # Admin users can see all categories
        categories = Category.objects.all().order_by("name")
    else:
        # Regular users only see active categories
        categories = Category.objects.filter(is_active=True).order_by("name")
    
    # Optional search functionality
    search_query = request.query_params.get('search', '')
    if search_query:
        categories = categories.filter(name__icontains=search_query)
    
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data)


@api_view(["GET"])
def get_category_detail(request, category_id):
    """
    Get details of a specific category
    """
    try:
        category = Category.objects.get(id=category_id)
        
        # Check if category is active or user is admin
        if not category.is_active and not (request.user.is_authenticated and request.user.is_staff):
            return Response(
                {"detail": "Category not found or inactive."},
                status=status.HTTP_404_NOT_FOUND
            )
            
        serializer = CategorySerializer(category)
        return Response(serializer.data)
        
    except Category.DoesNotExist:
        return Response(
            {"detail": "Category not found."},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsAdminUser])
def create_category(request):
    """
    Create a new category (Admin only)
    """
    serializer = CategorySerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["PUT", "PATCH"])
@permission_classes([IsAuthenticated, IsAdminUser])
def update_category(request, category_id):
    """
    Update a category (Admin only)
    PUT: Full update
    PATCH: Partial update
    """
    try:
        category = Category.objects.get(id=category_id)
        
        # Determine if it's a partial update
        is_partial = request.method == "PATCH"
        
        serializer = CategorySerializer(
            category, 
            data=request.data, 
            partial=is_partial
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
    except Category.DoesNotExist:
        return Response(
            {"detail": "Category not found."},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(["DELETE"])
@permission_classes([IsAuthenticated, IsAdminUser])
def delete_category(request, category_id):
    """
    Soft delete a category (Admin only)
    Instead of hard delete, we mark as inactive
    """
    try:
        category = Category.objects.get(id=category_id)
        
        # Soft delete: mark as inactive instead of hard delete
        category.is_active = False
        category.save()
        
        return Response(
            {"message": "Category deactivated successfully."},
            status=status.HTTP_200_OK
        )
        
    except Category.DoesNotExist:
        return Response(
            {"detail": "Category not found."},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsAdminUser])
def restore_category(request, category_id):
    """
    Restore a soft-deleted category (Admin only)
    """
    try:
        category = Category.objects.get(id=category_id)
        
        # Restore the category
        category.is_active = True
        category.save()
        
        serializer = CategorySerializer(category)
        return Response(
            {"message": "Category restored successfully.", "category": serializer.data},
            status=status.HTTP_200_OK
        )
        
    except Category.DoesNotExist:
        return Response(
            {"detail": "Category not found."},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(["GET"])
def category_statistics(request):
    """
    Get statistics about categories (Admin only)
    """
    if not request.user.is_authenticated or not request.user.is_staff:
        return Response(
            {"detail": "Permission denied."},
            status=status.HTTP_403_FORBIDDEN
        )
    
    total_categories = Category.objects.count()
    active_categories = Category.objects.filter(is_active=True).count()
    inactive_categories = Category.objects.filter(is_active=False).count()
    
    return Response({
        "total_categories": total_categories,
        "active_categories": active_categories,
        "inactive_categories": inactive_categories,
        "active_percentage": (active_categories / total_categories * 100) if total_categories > 0 else 0
    })