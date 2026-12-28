# سینما پلاس (بازنویسی کامل از صفر — Django REST API + Next.js 15)

معماری کاملاً مجزا و مدرن بدون وابستگی به کدهای قدیمی:
- **`backend/`**: Django 5 + Django REST Framework + SimpleJWT + Swagger Docs + تولید خودکار صندلی‌ها + دستور آماده `seed_cinema`.
- **`frontend/`**: Next.js 15 (App Router) + TypeScript + Tailwind CSS + فونت وزیرمتن + Dark Mode و RTL.

---

## ۱. راه‌اندازی بک‌اند (Django)

در ترمینال (PowerShell):
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py makemigrations accounts cinema
python manage.py migrate
python manage.py seed_cinema
python manage.py createsuperuser
python manage.py runserver
```

آدرس‌های مفید بک‌اند:
- مستندات Swagger API: `http://127.0.0.1:8000/api/docs/`
- پنل ادمین Django: `http://127.0.0.1:8000/admin/`

---

## ۲. راه‌اندازی فرانت‌اند (Next.js)

در یک ترمینال جدید:
```powershell
cd frontend
npm install
npm run dev
```

سایت روی `http://localhost:3000` بالا می‌آید.
