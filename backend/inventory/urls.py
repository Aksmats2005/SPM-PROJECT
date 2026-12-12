from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CategoryViewSet, ProductViewSet, RecordStockView, StockHistoryViewSet

router = DefaultRouter()
router.register("categories", CategoryViewSet, basename="category")
router.register("products", ProductViewSet, basename="product")
router.register("history", StockHistoryViewSet, basename="history")

urlpatterns = [
    path("stock/", RecordStockView.as_view(), name="record-stock"),
    path("", include(router.urls)),
]
