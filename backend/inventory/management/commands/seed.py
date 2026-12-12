from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from inventory.models import Category, Product, StockMovement

CATEGORIES = ["Electronics", "Stationery", "Furniture"]

# name, sku, category, price, qty, min
PRODUCTS = [
    ("USB-C Cable", "EL-001", "Electronics", 299, 40, 10),
    ("Wireless Mouse", "EL-002", "Electronics", 799, 4, 8),
    ("Keyboard", "EL-003", "Electronics", 1499, 15, 6),
    ("A4 Notebook", "ST-001", "Stationery", 60, 120, 30),
    ("Gel Pen (Blue)", "ST-002", "Stationery", 20, 18, 50),
    ("Stapler", "ST-003", "Stationery", 140, 25, 10),
    ("Office Chair", "FU-001", "Furniture", 5200, 7, 3),
    ("Desk Lamp", "FU-002", "Furniture", 950, 2, 5),
    ("Monitor Stand", "FU-003", "Furniture", 1100, 12, 4),
    ("HDMI Cable", "EL-004", "Electronics", 350, 33, 10),
]

# sku, type, qty, note, days ago
HISTORY = [
    ("EL-001", "IN", 50, "Opening stock", 6),
    ("EL-001", "OUT", 10, "Order #1042", 4),
    ("ST-001", "IN", 150, "Supplier delivery", 3),
    ("ST-001", "OUT", 30, "School order", 2),
    ("EL-002", "OUT", 6, "Order #1051", 1),
]


class Command(BaseCommand):
    help = "Load the same demo data the React app ships with (wipes existing inventory data)."

    @transaction.atomic
    def handle(self, *args, **opts):
        StockMovement.objects.all().delete()
        Product.objects.all().delete()
        Category.objects.all().delete()

        cats = {n: Category.objects.create(name=n) for n in CATEGORIES}
        prods = {}
        for name, sku, cat, price, qty, mn in PRODUCTS:
            prods[sku] = Product.objects.create(
                name=name, sku=sku, category=cats[cat], price=price, qty=qty, min_qty=mn
            )
        for sku, typ, qty, note, days in HISTORY:
            m = StockMovement.objects.create(
                product=prods[sku], product_name=prods[sku].name, type=typ, qty=qty, note=note
            )
            # auto_now_add ignores passed values, so backdate with update()
            StockMovement.objects.filter(pk=m.pk).update(date=timezone.now() - timedelta(days=days))

        self.stdout.write(self.style.SUCCESS("Seeded demo data."))
