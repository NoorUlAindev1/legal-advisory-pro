# ⚖️ Legal Advisory Pro - Full Stack Management System v2.0

A complete, full-stack legal firm management platform with frontend UI, backend REST API, and a full database — all running as a modern web application.

---

## 🚀 Pages & Features

### 📊 Dashboard
- Real-time stats: Attorneys, Clients, Active Cases, Appointments, Revenue, Pending Invoices
- **Case Type Distribution** — Doughnut chart (Chart.js)
- **Case Status Overview** — Bar chart (Chart.js)
- Today's Appointments panel
- Recent Cases panel
- Recent Invoices panel

### 👨‍⚖️ Attorneys Page
- View all attorneys in a responsive grid
- Add / Edit / Delete attorneys
- Status badges: Active, Inactive, On Leave
- Display: Experience, Cases Won, Active Cases, Hourly Rate
- Real professional headshots (built-in for sample attorneys)
- Live search filter

### 👥 Clients Page
- Full client management with data table
- Add / Edit / Delete / View clients
- Status filter: All / Active / Inactive / Prospect
- Mini stats bar (Total / Active / Prospects)
- View detail modal with all client info
- Live search

### 📅 Appointments Page
- Schedule, Edit, Delete appointments
- Status filters: Scheduled / Confirmed / Completed / Cancelled
- Appointment details: Attorney, Date, Time, Type, Fee, Duration
- Live search
- Color-coded by status

### 💼 Case Management Page
- Full case lifecycle management
- Priority labels: Low / Medium / High / Urgent
- Status: Open / In Progress / Pending / Closed / Won / Lost
- Court dates, Filing dates, Estimated case value
- View detail modal
- Edit & Delete
- Filter by status + Live search

### 💰 Billing & Invoices Page
- Create, Edit, Delete, View invoices
- One-click "Mark as Paid"
- Auto-calculate amount from Hours × Rate
- Revenue stats: Paid / Pending / Overdue / Total
- Filter: All / Draft / Sent / Paid / Overdue
- Invoice number auto-generation

### 📆 Calendar Page
- Full monthly calendar view
- Shows appointments by date
- Shows court dates from cases
- Navigate months (prev/next)
- Today highlighted

### ℹ️ About Us Page
- Firm overview, values, practice areas
- Contact information cards

---

## 🗄️ Database (5 Tables)

### `attorneys`
| Field | Type |
|---|---|
| id | text |
| name | text |
| title | text |
| email | text |
| phone | text |
| experience | number |
| hourly_rate | number |
| status | text (Active/Inactive/On Leave) |
| cases_won | number |
| bio | rich_text |
| photo_url | text |
| specialization | text |

### `clients`
| Field | Type |
|---|---|
| id | text |
| name | text |
| email | text |
| phone | text |
| address | text |
| city | text |
| status | text (Active/Inactive/Prospect) |
| attorney_id | text |
| notes | rich_text |
| total_cases | number |
| total_billed | number |

### `appointments`
| Field | Type |
|---|---|
| id | text |
| client_name | text |
| client_email | text |
| client_phone | text |
| attorney_id | text |
| client_id | text |
| appointment_date | text |
| appointment_time | text |
| consultation_type | text |
| status | text |
| fee | number |
| duration | number |
| notes | rich_text |

### `cases`
| Field | Type |
|---|---|
| id | text |
| title | text |
| client_name | text |
| client_id | text |
| attorney_id | text |
| case_type | text |
| status | text |
| priority | text |
| court_date | text |
| filing_date | text |
| estimated_value | number |
| hours_logged | number |
| description | rich_text |

### `invoices`
| Field | Type |
|---|---|
| id | text |
| invoice_number | text |
| client_id | text |
| client_name | text |
| attorney_id | text |
| case_id | text |
| case_title | text |
| amount | number |
| tax | number |
| total | number |
| status | text |
| due_date | text |
| issue_date | text |
| hours | number |
| hourly_rate | number |
| description | text |

---

## 🔌 REST API Endpoints

### Attorneys
- `GET tables/attorneys?limit=200` — List all
- `POST tables/attorneys` — Create
- `PUT tables/attorneys/{id}` — Update
- `DELETE tables/attorneys/{id}` — Delete

### Clients
- `GET tables/clients?limit=500` — List all
- `POST tables/clients` — Create
- `PUT tables/clients/{id}` — Update
- `DELETE tables/clients/{id}` — Delete

### Appointments
- `GET tables/appointments?limit=500` — List all
- `POST tables/appointments` — Create
- `PUT tables/appointments/{id}` — Update
- `DELETE tables/appointments/{id}` — Delete

### Cases
- `GET tables/cases?limit=500` — List all
- `POST tables/cases` — Create
- `PUT tables/cases/{id}` — Update
- `DELETE tables/cases/{id}` — Delete

### Invoices
- `GET tables/invoices?limit=500` — List all
- `POST tables/invoices` — Create
- `PUT tables/invoices/{id}` — Update
- `DELETE tables/invoices/{id}` — Delete

---

## 📁 File Structure

```
legal-advisory-pro/
├── index.html          # All pages (SPA)
├── css/
│   └── style.css       # Complete professional styling
├── js/
│   └── main.js         # Full app logic, CRUD, charts, calendar
└── README.md
```

---

## 🎨 Tech Stack

| Layer | Technology |
|---|---|
| Frontend HTML | HTML5 Semantic |
| Styling | CSS3 (Grid, Flexbox, Variables) |
| JavaScript | ES6+ Vanilla JS (no framework) |
| Icons | Font Awesome 6 |
| Charts | Chart.js (CDN) |
| Fonts | Google Fonts (Playfair Display, Inter, Lora) |
| Backend/DB | RESTful Table API (Genspark) |

---

## ✅ Implemented Features

- [x] Dashboard with live stats + 2 charts
- [x] Attorney CRUD + search
- [x] Client CRUD + search + filter + view modal
- [x] Appointment CRUD + search + filter + status
- [x] Case CRUD + search + filter + priority + view modal
- [x] Invoice CRUD + search + filter + mark paid + auto-calculate
- [x] Monthly Calendar with appointments + court dates
- [x] Toast notifications system
- [x] Confirm delete modal
- [x] Responsive design (mobile, tablet, desktop)
- [x] Sidebar with section labels + user panel

---

## 🔮 Future Enhancements

- [ ] User authentication (login/roles)
- [ ] PDF invoice generation
- [ ] Email notifications (via external API)
- [ ] Document upload & management
- [ ] Time tracker per case
- [ ] Drag & drop calendar scheduling
- [ ] Client portal (self-service)
- [ ] Advanced reporting exports

---

**Built with ⚖️ for Legal Professionals**
