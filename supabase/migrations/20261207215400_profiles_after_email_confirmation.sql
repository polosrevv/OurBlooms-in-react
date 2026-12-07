create table if not exists public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    username text not null,
    created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
    on public.profiles
    for select
    to authenticated
    using ((select auth.uid()) = id);

grant select on public.profiles to authenticated;

create or replace function public.create_profile_after_email_confirmation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id, username)
    values (
        new.id,
        coalesce(
            nullif(new.raw_user_meta_data ->> 'username', ''),
            nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
            'New user'
        )
    )
    on conflict (id) do nothing;

    return new;
end;
$$;

drop trigger if exists create_profile_after_email_confirmation on auth.users;
create trigger create_profile_after_email_confirmation
    after update of email_confirmed_at on auth.users
    for each row
    when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
    execute function public.create_profile_after_email_confirmation();

insert into public.profiles (id, username)
select
    users.id,
    coalesce(
        nullif(users.raw_user_meta_data ->> 'username', ''),
        nullif(split_part(coalesce(users.email, ''), '@', 1), ''),
        'New user'
    )
from auth.users as users
where users.email_confirmed_at is not null
on conflict (id) do nothing;
