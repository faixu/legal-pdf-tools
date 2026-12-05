-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Custom types
create type plan_type as enum ('free', 'pro', 'team');
create type document_status as enum ('draft', 'pending_signature', 'signed', 'completed', 'expired', 'canceled');
create type signer_role as enum ('signer', 'approver', 'viewer');
create type signer_status as enum ('pending', 'signed', 'declined', 'expired');

-- Profiles table (extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  plan plan_type default 'free',
  stripe_customer_id text,
  stripe_subscription_id text,
  subscription_status text,
  documents_used integer default 0,
  documents_limit integer default 3,
  templates_used integer default 0,
  templates_limit integer default 1,
  signatures_used integer default 0,
  signatures_limit integer default 3,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Templates table
create table templates (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  description text,
  category text not null,
  content jsonb not null default '{"blocks": []}',
  variables jsonb not null default '[]',
  is_public boolean default false,
  usage_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Documents table
create table documents (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  template_id uuid references templates on delete set null,
  title text not null,
  content jsonb not null default '{"blocks": []}',
  variables jsonb not null default '[]',
  status document_status default 'draft',
  file_url text,
  file_size integer,
  expires_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Document signers table
create table document_signers (
  id uuid default uuid_generate_v4() primary key,
  document_id uuid references documents on delete cascade not null,
  email text not null,
  name text,
  role signer_role default 'signer',
  "order" integer default 0,
  status signer_status default 'pending',
  signed_at timestamptz,
  signature_data jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Audit logs table
create table audit_logs (
  id uuid default uuid_generate_v4() primary key,
  document_id uuid references documents on delete cascade not null,
  user_id uuid references auth.users on delete set null,
  action text not null,
  details jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz default now()
);

-- Subscription plans table
create table subscription_plans (
  id text primary key,
  name text not null,
  price_monthly integer not null,
  price_yearly integer not null,
  stripe_price_id_monthly text,
  stripe_price_id_yearly text,
  documents_limit integer not null,
  templates_limit integer not null,
  signatures_limit integer not null,
  features jsonb not null default '[]',
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Insert default subscription plans
insert into subscription_plans (id, name, price_monthly, price_yearly, documents_limit, templates_limit, signatures_limit, features) values
  ('free', 'Free', 0, 0, 3, 1, 3, '["3 documents/month", "1 template", "3 signatures/month", "Basic templates", "Email support"]'::jsonb),
  ('pro', 'Pro', 1900, 19000, -1, -1, -1, '["Unlimited documents", "Unlimited templates", "Unlimited signatures", "All templates", "Priority support", "Advanced editor", "Custom branding", "API access"]'::jsonb),
  ('team', 'Team', 4900, 49000, -1, -1, -1, '["Everything in Pro", "Up to 10 team members", "Team templates", "Shared workspace", "Admin controls", "SSO (coming soon)", "Dedicated support"]'::jsonb)
on conflict (id) do nothing;

-- RLS Policies
alter table profiles enable row level security;
alter table templates enable row level security;
alter table documents enable row level security;
alter table document_signers enable row level security;
alter table audit_logs enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = id);

-- Templates policies
create policy "Users can view own templates"
  on templates for select
  using (auth.uid() = user_id);

create policy "Users can create templates"
  on templates for insert
  with check (auth.uid() = user_id);

create policy "Users can update own templates"
  on templates for update
  using (auth.uid() = user_id);

create policy "Users can delete own templates"
  on templates for delete
  using (auth.uid() = user_id);

-- Documents policies
create policy "Users can view own documents"
  on documents for select
  using (auth.uid() = user_id);

create policy "Users can create documents"
  on documents for insert
  with check (auth.uid() = user_id);

create policy "Users can update own documents"
  on documents for update
  using (auth.uid() = user_id);

create policy "Users can delete own documents"
  on documents for delete
  using (auth.uid() = user_id);

-- Document signers policies
create policy "Document owner can view signers"
  on document_signers for select
  using (
    exists (
      select 1 from documents
      where documents.id = document_signers.document_id
      and documents.user_id = auth.uid()
    )
  );

create policy "Document owner can manage signers"
  on document_signers for all
  using (
    exists (
      select 1 from documents
      where documents.id = document_signers.document_id
      and documents.user_id = auth.uid()
    )
  );

create policy "Signers can view their own entry"
  on document_signers for select
  using (email = (select email from auth.users where id = auth.uid()));

create policy "Signers can update their own entry"
  on document_signers for update
  using (email = (select email from auth.users where id = auth.uid()));

-- Audit logs policies
create policy "Document owner can view audit logs"
  on audit_logs for select
  using (
    exists (
      select 1 from documents
      where documents.id = audit_logs.document_id
      and documents.user_id = auth.uid()
    )
  );

-- Indexes
create index idx_templates_user_id on templates(user_id);
create index idx_templates_category on templates(category);
create index idx_documents_user_id on documents(user_id);
create index idx_documents_status on documents(status);
create index idx_documents_template_id on documents(template_id);
create index idx_document_signers_document_id on document_signers(document_id);
create index idx_document_signers_email on document_signers(email);
create index idx_audit_logs_document_id on audit_logs(document_id);

-- Updated at triggers
create function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_profiles_updated_at
  before update on profiles
  for each row execute function update_updated_at_column();

create trigger update_templates_updated_at
  before update on templates
  for each row execute function update_updated_at_column();

create trigger update_documents_updated_at
  before update on documents
  for each row execute function update_updated_at_column();

create trigger update_document_signers_updated_at
  before update on document_signers
  for each row execute function update_updated_at_column();

create trigger update_subscription_plans_updated_at
  before update on subscription_plans
  for each row execute function update_updated_at_column();

-- Functions for usage tracking
create or replace function increment_usage(user_id uuid, metric text)
returns integer as $$
declare
  new_value integer;
begin
  case metric
    when 'documents' then
      update profiles
      set documents_used = documents_used + 1,
          updated_at = now()
      where id = user_id
      returning documents_used into new_value;
    when 'templates' then
      update profiles
      set templates_used = templates_used + 1,
          updated_at = now()
      where id = user_id
      returning templates_used into new_value;
    when 'signatures' then
      update profiles
      set signatures_used = signatures_used + 1,
          updated_at = now()
      where id = user_id
      returning signatures_used into new_value;
    else
      raise exception 'Invalid metric';
  end case;
  return new_value;
end;
$$ language plpgsql security definer;

create or replace function can_create_document(user_id uuid)
returns boolean as $$
declare
  user_profile profiles;
begin
  select * into user_profile from profiles where id = user_id;
  if not found then
    return false;
  end if;
  if user_profile.documents_limit = -1 then
    return true;
  end if;
  return user_profile.documents_used < user_profile.documents_limit;
end;
$$ language plpgsql security definer;

create or replace function can_create_template(user_id uuid)
returns boolean as $$
declare
  user_profile profiles;
begin
  select * into user_profile from profiles where id = user_id;
  if not found then
    return false;
  end if;
  if user_profile.templates_limit = -1 then
    return true;
  end if;
  return user_profile.templates_used < user_profile.templates_limit;
end;
$$ language plpgsql security definer;

-- Function to handle new user signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email, full_name, plan, documents_limit, templates_limit, signatures_limit)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    'free',
    3,
    1,
    3
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();