# marketplace/views/products.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.db.models import Q

from marketplace.models import Product
from marketplace.api.permissions import IsClient
from ..serializers import ProductSerializer, ProductMiniSerializer

@api_view(["GET", "POST"])
def list_products(request):

    # 🌍 PUBLIC — CLIENT MARKETPLACE
    if request.method == "GET":
        products = Product.objects.filter(is_active=True)

        category = request.GET.get("category")
        search = request.GET.get("search")
        featured = request.GET.get("featured")
        min_price = request.GET.get("min_price")
        max_price = request.GET.get("max_price")
        in_stock = request.GET.get("in_stock")
        sort_by = request.GET.get("sort_by", "-created_at")

        if category:
            products = products.filter(category__iexact=category)

        if search:
            products = products.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(category__icontains=search)
            )

        if featured and featured.lower() == "true":
            products = products.filter(featured=True)

        if min_price:
            try:
                products = products.filter(price__gte=float(min_price))
            except ValueError:
                pass

        if max_price:
            try:
                products = products.filter(price__lte=float(max_price))
            except ValueError:
                pass

        if in_stock and in_stock.lower() == "true":
            products = products.filter(in_stock=True)

        valid_sort_fields = ["name", "price", "created_at"]
        if sort_by.lstrip("-") in valid_sort_fields:
            products = products.order_by(sort_by)
        else:
            products = products.order_by("-created_at")

        serializer = ProductSerializer(products, many=True)
        return Response({"products": serializer.data})


    # 🔐 ADMIN — CREATE PRODUCT
    elif request.method == "POST":
        if not request.user.is_authenticated:
            return Response({"detail": "Authentication required"}, status=status.HTTP_401_UNAUTHORIZED)

        serializer = ProductSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET", "PUT", "PATCH", "DELETE"])
def product_detail(request, product_id):
    product = get_object_or_404(Product, id=product_id)

    # 🌍 PUBLIC
    if request.method == "GET":
        serializer = ProductSerializer(product)
        return Response(serializer.data)

    # 🔐 ADMIN
    if not request.user.is_authenticated:
        return Response({"detail": "Authentication required"}, status=status.HTTP_401_UNAUTHORIZED)

    elif request.method in ["PUT", "PATCH"]:
        serializer = ProductSerializer(
            product,
            data=request.data,
            partial=(request.method == "PATCH")
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == "DELETE":
        product.delete()
        return Response(
            {"message": "Product deleted successfully"},
            status=status.HTTP_204_NO_CONTENT
        )


@api_view(["GET"])
@permission_classes([AllowAny])
def featured_products(request):
    """
    Get featured products (for your FeaturedProducts.tsx component)
    """
    products = Product.objects.filter(
        is_active=True, 
        featured=True,
        in_stock=True
    ).order_by("-created_at")[:10]  # Fixed: Changed from -rating to -created_at
    
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def popular_products(request):
    """
    DEPRECATED: This endpoint is no longer used as "popular" field has been removed.
    Returns featured products instead to maintain backward compatibility.
    """
    products = Product.objects.filter(
        is_active=True,
        featured=True,  # Changed from popular=True to featured=True
        in_stock=True
    ).order_by("-created_at")[:20]  # Fixed: Changed from -rating to -created_at
    
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def products_by_category(request, category):
    """
    Get products by specific category
    """
    products = Product.objects.filter(
        is_active=True,
        category__iexact=category,
        in_stock=True
    ).order_by("-created_at")  # Fixed: Changed from -rating to -created_at
    
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def product_categories(request):
    """
    Get list of all available product categories
    """
    categories = Product.objects.filter(is_active=True).values_list(
        "category", flat=True
    ).distinct()
    
    return Response(list(categories))