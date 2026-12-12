from django.core.validators import MinValueValidator
from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ["id"]
        verbose_name_plural = "categories"

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=200)
    sku = models.CharField(max_length=50, unique=True)
    # PROTECT: a category that still has products cannot be deleted
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    price = models.DecimalField(max_digits=12, decimal_places=2, validators=[MinValueValidator(0)])
    qty = models.PositiveIntegerField(default=0)
    min_qty = models.PositiveIntegerField(default=0)  # exposed to the frontend as "min"

    class Meta:
        ordering = ["id"]

    @property
    def is_low(self):
        return self.qty < self.min_qty

    def __str__(self):
        return f"{self.sku} - {self.name}"


class StockMovement(models.Model):
    IN, OUT = "IN", "OUT"
    TYPES = [(IN, "Stock in"), (OUT, "Stock out")]

    # History survives product deletion (same as the frontend, which keeps the name)
    product = models.ForeignKey(Product, null=True, on_delete=models.SET_NULL, related_name="movements")
    product_name = models.CharField(max_length=200)
    type = models.CharField(max_length=3, choices=TYPES)
    qty = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    note = models.CharField(max_length=255, blank=True, default="")
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-date", "-id"]

    def __str__(self):
        return f"{self.type} {self.qty} x {self.product_name}"
