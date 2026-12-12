# Inventory server (Django + DRF)

    python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
    pip install -r requirements.txt
    python manage.py makemigrations inventory
    python manage.py migrate
    python manage.py seed            # optional demo data
    python manage.py createsuperuser # optional, for /admin/
    python manage.py runserver 8000

## API (all JSON, base `/api/`)

| Method | Path | Notes |
|---|---|---|
| GET/POST | `/categories/` | `{id, name}` |
| GET/PUT/PATCH/DELETE | `/categories/<id>/` | DELETE returns 409 if the category has products |
| GET/POST | `/products/` | `{id, name, sku, categoryId, price, qty, min}`; filters `?categoryId=1`, `?low=1` |
| GET/PUT/PATCH/DELETE | `/products/<id>/` | |
| GET | `/history/` | `{id, productId, product, type, qty, note, date}`; filter `?productId=` |
| POST | `/stock/` | `{productId, type: "IN"\|"OUT", qty, note}` -> `{product, entry}`; OUT can't exceed stock |

## Connecting the React app
Add to the frontend `package.json`: `"proxy": "http://localhost:8000"`
then call `fetch("/api/products/")` etc.
