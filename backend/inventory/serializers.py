from rest_framework import serializers

from .models import Category, Product, StockMovement


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name"]


class ProductSerializer(serializers.ModelSerializer):
    """Uses the same field names as the React app: categoryId, min."""

    categoryId = serializers.PrimaryKeyRelatedField(source="category", queryset=Category.objects.all())
    min = serializers.IntegerField(source="min_qty", min_value=0)
    price = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0, coerce_to_string=False)
    qty = serializers.IntegerField(min_value=0)

    class Meta:
        model = Product
        fields = ["id", "name", "sku", "categoryId", "price", "qty", "min"]


class StockMovementSerializer(serializers.ModelSerializer):
    productId = serializers.IntegerField(source="product_id", read_only=True)
    product = serializers.CharField(source="product_name", read_only=True)

    class Meta:
        model = StockMovement
        fields = ["id", "productId", "product", "type", "qty", "note", "date"]


class RecordStockSerializer(serializers.Serializer):
    productId = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all())
    type = serializers.ChoiceField(choices=[StockMovement.IN, StockMovement.OUT])
    qty = serializers.IntegerField(min_value=1)
    note = serializers.CharField(required=False, allow_blank=True, max_length=255, default="")
