# 05 — قاعدة البيانات: ERD و Schema الكامل

> القاعدة: **PostgreSQL 17** + **Prisma**. كل الجداول التشغيلية تحتوي `tenant_id` (عزل Multi-tenant عبر RLS)، و`created_at/updated_at/deleted_at` (Soft delete)، ومفاتيح `uuid`.

## مخرج 8: ERD (مبسّط للعلاقات الأساسية)

```mermaid
erDiagram
    TENANTS ||--o{ BRANCHES : has
    TENANTS ||--o{ USERS : has
    USERS }o--o{ ROLES : assigned
    ROLES }o--o{ PERMISSIONS : grants
    USERS ||--o| EMPLOYEES : profile

    CARS }o--|| MAKES : brand
    CARS }o--|| MODELS : model
    CARS ||--o{ CAR_IMAGES : has
    CARS ||--o{ CAR_VIDEOS : has
    CARS }o--o| OWNERS : brokered_by

    CUSTOMERS ||--o{ LEADS : has
    LEADS }o--|| USERS : assigned_to
    LEADS ||--o{ INTERACTIONS : logs
    LEADS }o--o| CARS : interested_in

    FINANCING_REQUESTS }o--|| CUSTOMERS : for
    FINANCING_REQUESTS }o--|| CARS : on
    FINANCING_REQUESTS }o--|| FINANCING_PARTNERS : via
    FINANCING_REQUESTS ||--o| CONTRACTS : produces

    CONTRACTS ||--o{ CONTRACT_FILES : has
    CONTRACTS ||--o| INSTALLMENT_PLANS : creates
    INSTALLMENT_PLANS ||--o{ INSTALLMENTS : schedule
    INSTALLMENTS ||--o{ PAYMENTS : paid_by

    APPOINTMENTS }o--|| CARS : for
    APPOINTMENTS }o--|| CUSTOMERS : by

    WHOLESALE_DEALERS ||--o{ WHOLESALE_ORDERS : places
    WHOLESALE_ORDERS ||--o{ WHOLESALE_ORDER_ITEMS : contains
    WHOLESALE_ORDER_ITEMS }o--|| CARS : references

    TRANSACTIONS }o--o| CONTRACTS : from
    EXPENSES }o--|| BRANCHES : in
    NOTIFICATIONS }o--|| USERS : to
    AUDIT_LOGS }o--|| USERS : actor
```

## مخرج 7: Database Schema (تفصيل الجداول)

### الجداول الأساسية (Foundation)

**tenants** — الفروع/الشركات (المستأجرون)
| عمود | نوع | ملاحظات |
|------|-----|---------|
| id | uuid PK | |
| name | varchar | اسم الشركة/الفرع |
| country | enum | JO/EG/SY/IQ |
| currency | char(3) | JOD/EGP/SYP/IQD |
| locale_default | varchar | ar/en |
| timezone | varchar | |
| settings | jsonb | إعدادات خاصة |
| created_at/updated_at | timestamptz | |

**branches** — فروع داخل المستأجر
`id PK, tenant_id FK→tenants, name, address, phone, geo (point), is_active`

**users**
`id PK, tenant_id FK, email (unique per tenant), phone, password_hash, full_name, status (active/suspended), is_2fa_enabled, totp_secret(enc), last_login_at`

**roles**
`id PK, tenant_id FK (null=system), name (super_admin/admin/sales/collections/data_entry/customer/owner/wholesale), scope (tenant/branch/self), is_system`

**permissions**
`id PK, key (resource:action), description`

**role_permissions** — رابط M:N
`role_id FK, permission_id FK` (PK مركّب)

**user_roles** — رابط M:N + استثناءات
`user_id FK, role_id FK, branch_id FK(null)` (PK مركّب)

**employees** — ملف الموظف
`id PK, user_id FK, branch_id FK, job_title, hire_date, commission_rate, target_monthly`

**owners** — ملّاك المركبات (الوساطة)
`id PK, tenant_id FK, full_name, national_id, phone, email, iban/payout_info(enc), notes`

---

### السيارات (Inventory)

**makes** `id PK, name, logo` · **models** `id PK, make_id FK, name` · **trims** `id PK, model_id FK, name`

**cars**
| عمود | نوع | ملاحظات |
|------|-----|---------|
| id | uuid PK | |
| tenant_id, branch_id | FK | |
| internal_code | varchar unique | تلقائي |
| vin | varchar(17) unique | |
| plate_number | varchar null | |
| make_id, model_id, trim_id | FK | |
| year | int | |
| color_exterior, color_interior | varchar | |
| fuel_type | enum | petrol/diesel/hybrid/electric |
| transmission | enum | auto/manual/cvt |
| engine | varchar | |
| mileage | int | |
| body_type | enum | sedan/suv/... |
| status | enum | pending/available/reserved/sold/maintenance/hidden |
| purchase_price | numeric(14,2) | داخلي |
| cash_price, installment_price | numeric(14,2) | |
| down_payment, monthly_installment | numeric(14,2) | تقديري |
| financing_months | int | |
| fees | numeric(14,2) | |
| warranty | varchar | |
| currency | char(3) | |
| owner_id | FK null | وساطة |
| is_wholesale | bool | متاح للجملة |
| internal_notes | text | |
| published_at | timestamptz | |

**car_images** `id PK, car_id FK, url, sort_order, is_cover` 
**car_videos** `id PK, car_id FK, url, provider (stream/mux), duration`
**car_price_history** `id PK, car_id FK, field, old_value, new_value, changed_by, changed_at`

---

### العملاء و CRM

**customers**
`id PK, tenant_id FK, full_name, national_id, phone, email, address, source (enum), status (enum), assigned_to FK→users, user_id FK(null لربط حساب الموقع), notes`

**leads**
`id PK, tenant_id FK, customer_id FK, car_id FK(null), assigned_to FK→users, stage (new/contacted/qualified/offer/negotiation/won/lost), source, expected_value, lost_reason, next_followup_at`

**interactions** — سجل التعاملات
`id PK, lead_id FK, customer_id FK, type (call/message/meeting/visit/request/interest/offer), direction (in/out), summary, outcome, occurred_at, created_by FK`

**customer_documents** `id PK, customer_id FK, type (id/income/other), file_url, uploaded_by, verified`

---

### التمويل

**financing_partners** — البنوك/شركات التمويل
`id PK, tenant_id FK, name, type (bank/finance_co), min_down_payment_pct, available_terms (int[]), profit_rate/apr, admin_fee, api_endpoint(null), api_credentials(enc), is_active`

**financing_requests**
| عمود | نوع |
|------|-----|
| id PK · tenant_id FK · customer_id FK · car_id FK · partner_id FK | |
| car_value, down_payment, months, monthly_installment, rate, fees | numeric/int |
| monthly_income, employer | |
| status | enum: draft/submitted/under_review/pre_approved/approved/rejected/cancelled |
| external_ref | معرّف لدى الجهة |
| decision_notes | text |
| created_by FK | |

**financing_documents** `id PK, request_id FK, type, file_url`

---

### العقود

**contracts**
| عمود | نوع | ملاحظات |
|------|-----|---------|
| id PK · tenant_id FK | | |
| contract_number | varchar unique | تلقائي |
| type | enum | sale/installment/brokerage/listing/reservation |
| customer_id FK(null) · owner_id FK(null) · car_id FK · financing_request_id FK(null) | | |
| status | enum | draft/pending/signed/active/completed/cancelled |
| total_amount, down_payment, currency | | |
| template_id FK · locale | | |
| signed_at · signed_ip · signature_hash | | للتوقيع الإلكتروني |
| created_by FK | | |

**contract_templates** `id PK, tenant_id FK, type, locale, name, body (html/handlebars), version, is_active`
**contract_files** `id PK, contract_id FK, file_url, version, generated_at, hash`
**contract_signatures** `id PK, contract_id FK, signer_type (customer/owner/dealer), method (otp/draw), otp_verified, signed_at, ip, user_agent`

---

### التحصيل

**installment_plans**
`id PK, tenant_id FK, contract_id FK, principal, total_with_profit, months, monthly_amount, start_date, status (active/closed/defaulted)`

**installments**
| عمود | نوع |
|------|-----|
| id PK · plan_id FK · seq_no | int |
| due_date · amount | |
| status | enum: pending/paid/partial/overdue/rescheduled/waived |
| paid_amount · paid_at | |
| late_fee | numeric |
| rescheduled_from | uuid null |

**payments**
`id PK, tenant_id FK, installment_id FK(null), contract_id FK, amount, currency, method (cash/transfer/card/wallet), reference, received_by FK, received_at, gateway, gateway_ref`

**late_fee_policies** `id PK, tenant_id FK, type (fixed/percent/daily), value, grace_days`

---

### المواعيد والإشعارات والمالية

**appointments** `id PK, tenant_id FK, branch_id FK, car_id FK, customer_id FK, scheduled_at, status (requested/confirmed/done/cancelled/no_show), assigned_to FK, notes`

**notifications** `id PK, tenant_id FK, user_id FK(null), customer_id FK(null), channel (whatsapp/sms/email/push/inapp), template_key, payload jsonb, status (queued/sent/failed/read), event_type, sent_at`

**notification_templates** `id PK, tenant_id FK, event_type, channel, locale, subject, body, is_active`

**transactions** — حركات مالية موحّدة
`id PK, tenant_id FK, branch_id FK, type (sale/down_payment/installment/expense/refund/wholesale/payout), direction (in/out), amount, currency, fx_rate, reference_type, reference_id, occurred_at, created_by`

**expenses** `id PK, tenant_id FK, branch_id FK, category, amount, currency, description, paid_at, created_by, attachment_url`

---

### البيع بالجملة (B2B)

**wholesale_dealers** `id PK, tenant_id FK, user_id FK, company_name, tax_id, tier (enum), credit_limit, balance, status (pending/approved/suspended)`

**price_lists** `id PK, tenant_id FK, name, tier, valid_from, valid_to, is_active`
**price_list_items** `id PK, price_list_id FK, car_id FK(null)/make_id/model_id, min_qty, unit_price, discount_pct`

**wholesale_orders**
`id PK, tenant_id FK, dealer_id FK, status (draft/submitted/quoted/approved/contracted/preparing/delivered/closed), subtotal, discount, total, currency, contract_id FK(null), notes`
**wholesale_order_items** `id PK, order_id FK, car_id FK, qty, unit_price, line_total`

---

### النظام والتدقيق

**audit_logs** `id PK, tenant_id FK, actor_user_id FK, action, entity_type, entity_id, before jsonb, after jsonb, ip, user_agent, created_at`
**settings** `id PK, tenant_id FK(null=global), key, value jsonb, group`
**reports_cache** `id PK, tenant_id FK, report_key, params_hash, data jsonb, generated_at, expires_at`
**fx_rates** `id PK, base char(3), quote char(3), rate, as_of` — أسعار الصرف

### الفهارس الموصى بها (Indexes)
- `cars (tenant_id, status, make_id, model_id, year)`, `cars (vin)` فريد، `cars (internal_code)` فريد.
- `leads (tenant_id, assigned_to, stage, next_followup_at)`.
- `installments (plan_id, due_date, status)` لاستعلام المتأخرات.
- `payments (tenant_id, received_at)`، `transactions (tenant_id, occurred_at, type)`.
- `audit_logs (tenant_id, entity_type, entity_id, created_at)`.
- فهارس بحث نصي (GIN) على `customers (full_name, phone)`.
