# 07 — توثيق REST API

## مبادئ عامة
- **Base URL:** `https://api.qazanmotors.com/v1`
- **التنسيق:** JSON. **المصادقة:** `Authorization: Bearer <access_token>` (JWT).
- **Tenant:** يُستنتج من الـtoken أو يُمرَّر عبر `X-Tenant-Id` للـSuper Admin.
- **اللغة:** `Accept-Language: ar|en`. **الترقيم:** `?page=1&limit=20&sort=-created_at`.
- **التحقق:** عبر DTO + Zod/class-validator. **الأخطاء:** صيغة موحّدة.

```json
// شكل الخطأ الموحّد
{ "statusCode": 422, "error": "ValidationError",
  "message": "بيانات غير صالحة",
  "details": [{ "field": "phone", "rule": "required" }],
  "traceId": "req_8h2..." }
```

```json
// شكل الاستجابة المرقّمة
{ "data": [ ... ], "meta": { "page": 1, "limit": 20, "total": 128, "totalPages": 7 } }
```

### رموز الحالة
`200 OK · 201 Created · 204 No Content · 400 Bad Request · 401 Unauthorized · 403 Forbidden · 404 Not Found · 409 Conflict · 422 Validation · 429 Rate Limited · 500 Server Error`

---

## مخرج 9: نقاط النهاية (Endpoints)

### Auth
| Method | URL | الوصف | Auth |
|--------|-----|-------|------|
| POST | `/auth/register` | تسجيل عميل | عام |
| POST | `/auth/login` | دخول (يرجع access+refresh) | عام |
| POST | `/auth/otp/request` | إرسال OTP للهاتف | عام |
| POST | `/auth/otp/verify` | تحقق OTP | عام |
| POST | `/auth/2fa/enable` · `/auth/2fa/verify` | تفعيل/تحقق TOTP | مستخدم |
| POST | `/auth/refresh` | تجديد التوكن | refresh token |
| POST | `/auth/logout` | إنهاء الجلسة | مستخدم |

```http
POST /v1/auth/login
{ "identifier": "user@mail.com", "password": "••••••" }
→ 200 { "accessToken":"...", "refreshToken":"...", "user": { "id":"...", "roles":["sales"] } }
```

### Cars (المخزون)
| Method | URL | الوصف | Auth/Authz |
|--------|-----|-------|------------|
| GET | `/cars` | قائمة + فلاتر (make, model, yearMin, priceMax, fuel, status...) | عام (متاحة فقط) |
| GET | `/cars/:id` | تفاصيل سيارة | عام |
| GET | `/cars/search` | بحث Meilisearch | عام |
| POST | `/cars` | إنشاء (حالة pending) | `cars:create` |
| PATCH | `/cars/:id` | تعديل | `cars:update` |
| PATCH | `/cars/:id/status` | تغيير الحالة (اعتماد/حجز...) | `cars:approve` |
| POST | `/cars/:id/images` | رفع صور | `cars:update` |
| DELETE | `/cars/:id` | حذف ناعم | `cars:delete` |

```http
GET /v1/cars?make=toyota&priceMax=15000&status=available&page=1
→ 200 { "data":[{ "id":"...","internalCode":"JO-AMM-000123","title":"Toyota Corolla 2021",
        "cashPrice":12500,"currency":"JOD","monthlyInstallment":320,"cover":"https://...",
        "status":"available" }], "meta":{...} }
```

### Customers / Leads / Interactions (CRM)
| Method | URL | الوصف | Authz |
|--------|-----|-------|-------|
| GET/POST | `/customers` | قائمة/إنشاء | `customers:read/create` |
| GET/PATCH | `/customers/:id` | عرض/تعديل | `customers:*` |
| GET/POST | `/leads` | قائمة/إنشاء Lead | `leads:*` |
| PATCH | `/leads/:id/stage` | تغيير المرحلة | `leads:update` |
| POST | `/leads/:id/interactions` | تسجيل تفاعل | `leads:update` |
| POST | `/leads/:id/assign` | إسناد لموظف | `leads:assign` |

### Financing
| Method | URL | الوصف |
|--------|-----|-------|
| POST | `/financing/quote` | حساب قسط (يستدعي الجهة إن متاح) — عام |
| GET | `/financing/partners` | جهات التمويل المتاحة — عام |
| POST | `/financing/requests` | إنشاء طلب تمويل |
| GET | `/financing/requests/:id` | تتبّع الحالة |
| PATCH | `/financing/requests/:id/status` | تحديث الحالة (Admin/webhook البنك) |
| POST | `/financing/requests/:id/documents` | رفع وثائق |

```http
POST /v1/financing/quote
{ "carValue":15000,"downPayment":3000,"months":48,"partnerId":"...","currency":"JOD" }
→ 200 { "monthlyInstallment":312.5,"totalCost":18000,"rate":0.09,"fees":150,"source":"partner_api" }
```

### Contracts
| Method | URL | الوصف |
|--------|-----|-------|
| POST | `/contracts` | إنشاء عقد من قالب (رقم تلقائي) |
| GET | `/contracts/:id` | تفاصيل |
| POST | `/contracts/:id/generate-pdf` | توليد PDF |
| POST | `/contracts/:id/sign` | توقيع إلكتروني (OTP/رسم) |
| GET | `/contracts/:id/files` | النسخ/الأرشيف |

### Collections (التحصيل)
| Method | URL | الوصف |
|--------|-----|-------|
| GET | `/installment-plans/:id` | جدول الأقساط |
| GET | `/installments?status=overdue` | المتأخرات/المستحقة |
| POST | `/installments/:id/payments` | تسجيل دفعة |
| POST | `/installments/:id/reschedule` | إعادة جدولة |
| POST | `/installments/:id/late-fee` | احتساب/إعفاء غرامة |

### Appointments / Wholesale / Reports / Notifications
| Method | URL | الوصف |
|--------|-----|-------|
| POST | `/appointments` | حجز موعد معاينة (عام) |
| PATCH | `/appointments/:id/status` | تأكيد/إلغاء |
| GET | `/wholesale/catalog` | كتالوج الجملة (تاجر معتمد) |
| POST | `/wholesale/orders` | إنشاء طلب جملة |
| PATCH | `/wholesale/orders/:id/quote` | تسعير (Admin) |
| GET | `/reports/:key` | تقرير (sales/inventory/collections...) بمعطيات |
| GET | `/notifications` | إشعاراتي |
| POST | `/notifications/send` | إرسال إشعار (Admin) |
| POST | `/webhooks/finance/:partner` | استقبال تحديثات البنك (موقّع) |
| POST | `/webhooks/whatsapp` | استقبال ردود واتساب |

### الأمان على مستوى الـAPI
- كل endpoint محمي بـ`@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)`.
- **Rate limiting** (مثل 100 طلب/دقيقة، وأشد على `/auth`).
- **Idempotency-Key** للعمليات المالية (الدفعات/الطلبات).
- توثيق تفاعلي عبر **OpenAPI/Swagger** على `/docs`.
