from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AppViewSet, CredentialViewSet, FavoriteAppViewSet
from .views_modules import SystemModuleViewSet, ModuleDependencyViewSet
from .views import upload_system_icon_view

router = DefaultRouter()
router.register(r'apps', AppViewSet, basename='app')
router.register(r'credentials', CredentialViewSet, basename='credentials')
router.register(r'favorites', FavoriteAppViewSet, basename='favorites')
router.register(r'modules', SystemModuleViewSet, basename='module')
router.register(r'module-dependencies', ModuleDependencyViewSet, basename='module-dependency')

urlpatterns = [
    path('', include(router.urls)),
    path("upload-system-icon/", upload_system_icon_view),
]