-- Enable UUID generation in Supabase
create extension if not exists "pgcrypto";

-- Attorneys table
create table if not exists attorneys (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text,
  email text,
  phone text,
  experience int,
  hourly_rate numeric,
  status text,
  cases_won int,
  bio text,
  photo_url text,
  created_at timestamptz default now()
);

-- Clients table
create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  address text,
  city text,
  status text,
  attorney_id uuid references attorneys(id) on delete set null,
  notes text,
  total_cases int default 0,
  total_billed numeric default 0,
  created_at timestamptz default now()
);

-- Appointments table
create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  client_name text,
  client_email text,
  client_phone text,
  attorney_id uuid references attorneys(id) on delete set null,
  client_id uuid references clients(id) on delete set null,
  appointment_date text,
  appointment_time text,
  consultation_type text,
  status text,
  fee numeric default 0,
  duration int default 60,
  notes text,
  created_at timestamptz default now()
);

-- Cases table
create table if not exists cases (
  id uuid primary key default gen_random_uuid(),
  title text,
  client_name text,
  client_id uuid references clients(id) on delete set null,
  attorney_id uuid references attorneys(id) on delete set null,
  case_type text,
  status text,
  priority text,
  court_date text,
  filing_date text,
  estimated_value numeric default 0,
  hours_logged int default 0,
  description text,
  created_at timestamptz default now()
);

-- Invoices table
create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text,
  client_id uuid references clients(id) on delete set null,
  client_name text,
  attorney_id uuid references attorneys(id) on delete set null,
  case_id uuid references cases(id) on delete set null,
  case_title text,
  hours numeric default 0,
  hourly_rate numeric default 0,
  amount numeric default 0,
  tax numeric default 0,
  total numeric default 0,
  status text,
  issue_date text,
  due_date text,
  description text,
  created_at timestamptz default now()
);
