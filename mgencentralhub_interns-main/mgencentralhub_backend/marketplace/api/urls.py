from django.urls import path
from .views.cart import *
from .views.checkout import checkout
from .views.orders import *
from .views.products import *
from .views.saved_addresses import *
from .views.saved_payments import *
from .views.categories import *

urlpatterns = [
    # PRODUCT ENDPOINTS
    path("products/", list_products, name="product-list"),
    path("products/<uuid:product_id>/", product_detail, name="product-detail"),
    path("products/featured/", featured_products, name="featured-products"),
    path("products/popular/", popular_products, name="popular-products"),
    path("products/category/<str:category>/", products_by_category, name="products-by-category"),
    
    path("categories/", list_categories),
    path("categories/create/", create_category),
    path("categories/<uuid:category_id>/", update_category),
    path("categories/<uuid:category_id>/delete/", delete_category),
    
    # CART ENDPOINTS (existing)
    path("cart/", get_cart),
    path("cart/add/", add_to_cart),
    path("cart/item/<int:item_id>/", update_cart_item),
    path("cart/item/<int:item_id>/delete/", remove_cart_item),

    # CHECKOUT (existing)
    path("checkout/", checkout),

    # ORDERS (existing)
    path("orders/", list_orders),
    path("orders/<uuid:order_id>/", order_detail),

    # jerwin code:
    # SAVED ADDRESSES
    path("saved-addresses/", list_saved_addresses),
    path("saved-addresses/create/", create_saved_address),
    path("saved-addresses/<int:address_id>/", update_saved_address),
    path("saved-addresses/<int:address_id>/delete/", delete_saved_address),
    # jerwin code end

    # jerwin code:
    # SAVED PAYMENTS
    path("saved-payments/", list_saved_payments),
    path("saved-payments/create/", create_saved_payment),
    path("saved-payments/<int:payment_id>/", update_saved_payment),
    path("saved-payments/<int:payment_id>/delete/", delete_saved_payment),
    # jerwin code end
]

