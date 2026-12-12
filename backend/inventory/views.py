from django.db import transaction
from django.db.models import ProtectedError
from rest_framework import mixins, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Category, Product, StockMovement
from .serializers import (
    CategorySerializer,
    ProductSerializer,
    RecordStockSerializer,
    StockMovementSerializer,
)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "This category still has products. Move or delete them first."},
                status=status.HTTP_409_CONFLICT,
            )


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = Product.objects.select_related("category")
        category = self.request.query_params.get("categoryId")
        if category:
            qs = qs.filter(category_id=category)
        if self.request.query_params.get("low") == "1":
            from django.db.models import F
            qs = qs.filter(qty__lt=F("min_qty"))
        return qs


class StockHistoryViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    """Read-only; movements are created through /api/stock/."""

    serializer_class = StockMovementSerializer

    def get_queryset(self):
        qs = StockMovement.objects.all()
        product = self.request.query_params.get("productId")
        if product:
            qs = qs.filter(product_id=product)
        return qs


class RecordStockView(APIView):
    """POST {productId, type: "IN"|"OUT", qty, note?} -> updated product + history entry."""

    def post(self, request):
        s = RecordStockSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        d = s.validated_data

        with transaction.atomic():
            product = Product.objects.select_for_update().get(pk=d["productId"].pk)
            if d["type"] == StockMovement.OUT and d["qty"] > product.qty:
                return Response(
                    {"qty": [f"Only {product.qty} in stock."]},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            product.qty += d["qty"] if d["type"] == StockMovement.IN else -d["qty"]
            product.save(update_fields=["qty"])
            entry = StockMovement.objects.create(
                product=product, product_name=product.name,
                type=d["type"], qty=d["qty"], note=d["note"],
            )

        return Response(
            {"product": ProductSerializer(product).data, "entry": StockMovementSerializer(entry).data},
            status=status.HTTP_201_CREATED,
        )
