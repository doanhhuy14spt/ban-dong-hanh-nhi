-- ============================================================================
-- BẠN ĐỒNG HÀNH NHÍ AI – KHU VƯỜN TINH TÚ
-- Tệp thiết lập cấu trúc Cơ sở dữ liệu Đám mây Supabase PostgreSQL (7 Bảng + RLS)
-- Hướng dẫn: Sao chép toàn bộ nội dung tệp này dán vào Supabase SQL Editor và nhấn Run.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Bảng profiles: Lưu thông tin tài khoản Phụ huynh hoặc Giáo viên hỗ trợ
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Phụ huynh Đồng hành',
  role text not null default 'parent' check (role in ('parent', 'educator')),
  pin_code text not null default '1234' check (char_length(pin_code) = 4),
  parent_pin text check (parent_pin is null or char_length(parent_pin) = 4),
  created_at timestamptz not null default now()
);

-- 2. Bảng children: Hồ sơ cá nhân hóa của từng Bé (5 - 10 tuổi)
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles(id) on delete cascade,
  nickname text not null,
  birth_year integer not null,
  age_group text not null check (age_group in ('5-6', '7-8', '9-10')),
  special_interests text[] not null default '{}',
  sensory_flags jsonb not null default '{}'::jsonb,
  light_stars integer not null default 5 check (light_stars >= 0),
  calm_corner_visits integer not null default 0 check (calm_corner_visits >= 0),
  unlocked_rewards text[] not null default '{}',
  watered_flowers integer not null default 0 check (watered_flowers >= 0),
  last_emotion_level text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Bảng screening_questions: Ngân hàng 25 câu hỏi sàng lọc chuẩn hóa tiếng Việt
create table if not exists public.screening_questions (
  id integer primary key check (id between 1 and 25),
  domain text not null check (domain in (
    'pragmatic_comm',
    'peer_interaction',
    'emotion_tom',
    'cognitive_flexibility',
    'sensory_processing'
  )),
  title text not null,
  question_text text not null,
  daily_example text not null,
  display_order integer not null unique
);

-- 4. Bảng screening_assessments: Lưu kết quả các lần Phụ huynh làm bài sàng lọc
create table if not exists public.screening_assessments (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  parent_id uuid not null references public.profiles(id) on delete cascade,
  answers jsonb not null,
  domain_scores jsonb not null,
  total_score integer not null check (total_score between 0 and 75),
  support_tier text not null check (support_tier in ('emerald', 'amber', 'deep_blue')),
  completed_at timestamptz not null default now()
);

-- 5. Bảng game_sessions: Tổng hợp kết quả mỗi phiên Bé chơi một trò chơi
create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  game_type text not null check (game_type in ('emotion_detective', 'social_story', 'rule_switch')),
  duration_seconds integer not null default 0,
  accuracy_rate numeric(5,2) not null default 0,
  calm_corner_visits integer not null default 0,
  stars_earned integer not null default 0,
  summary_metrics jsonb not null default '{}'::jsonb,
  played_at timestamptz not null default now()
);

-- 6. Bảng interaction_events: Ghi nhận ngầm hành vi vi mô trong từng bước chơi
create table if not exists public.interaction_events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  step_index integer not null,
  event_type text not null,
  response_time_ms integer not null default 0,
  is_appropriate boolean not null default false,
  is_post_switch_error boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 7. Bảng ai_reports: Lưu Báo cáo phân tích đa chiều từ Gemini AI
create table if not exists public.ai_reports (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  assessment_id uuid references public.screening_assessments(id) on delete set null,
  parent_id uuid not null references public.profiles(id) on delete cascade,
  report_json jsonb not null,
  model_version text not null default 'gemini-2.5-flash',
  created_at timestamptz not null default now()
);

-- Chỉ mục tối ưu truy vấn
create index if not exists idx_children_parent_id on public.children(parent_id);
create index if not exists idx_assessments_child_id on public.screening_assessments(child_id);
create index if not exists idx_game_sessions_child_id on public.game_sessions(child_id);
create index if not exists idx_interaction_events_session_id on public.interaction_events(session_id);
create index if not exists idx_ai_reports_child_id on public.ai_reports(child_id);

-- Trigger tự động khởi tạo hồ sơ profiles khi người dùng đăng ký qua Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role, pin_code, parent_pin)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', 'Phụ huynh Đồng hành'),
    case
      when (new.raw_user_meta_data ->> 'role') in ('parent', 'educator')
      then (new.raw_user_meta_data ->> 'role')
      else 'parent'
    end,
    case
      when length(coalesce(new.raw_user_meta_data ->> 'parent_pin', '')) = 4
      then (new.raw_user_meta_data ->> 'parent_pin')
      when length(coalesce(new.raw_user_meta_data ->> 'pin_code', '')) = 4
      then (new.raw_user_meta_data ->> 'pin_code')
      else '1234'
    end,
    case
      when length(coalesce(new.raw_user_meta_data ->> 'parent_pin', '')) = 4
      then (new.raw_user_meta_data ->> 'parent_pin')
      when length(coalesce(new.raw_user_meta_data ->> 'pin_code', '')) = 4
      then (new.raw_user_meta_data ->> 'pin_code')
      else null
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- CHÍNH SÁCH BẢO MẬT CẤP ĐỘ DÒNG (ROW LEVEL SECURITY - BẮT BUỘC TRÊN CẢ 7 BẢNG)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.children enable row level security;
alter table public.screening_questions enable row level security;
alter table public.screening_assessments enable row level security;
alter table public.game_sessions enable row level security;
alter table public.interaction_events enable row level security;
alter table public.ai_reports enable row level security;

-- 1. screening_questions: Cho phép đọc công khai (SELECT), khóa hoàn toàn sửa/xóa từ trình duyệt
drop policy if exists "screening_questions_public_read" on public.screening_questions;
create policy "screening_questions_public_read"
  on public.screening_questions
  for select
  using (true);

-- 2. profiles: Chỉ chủ tài khoản (auth.uid() = id) mới xem và cập nhật được hồ sơ của mình
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 3. children: Kiểm tra quyền sở hữu auth.uid() = parent_id cho cả 4 thao tác
drop policy if exists "children_owner_all" on public.children;
create policy "children_owner_all"
  on public.children
  for all
  using (auth.uid() = parent_id)
  with check (auth.uid() = parent_id);

-- 4. screening_assessments: Kiểm tra quyền sở hữu auth.uid() = parent_id cho cả 4 thao tác
drop policy if exists "assessments_owner_all" on public.screening_assessments;
create policy "assessments_owner_all"
  on public.screening_assessments
  for all
  using (auth.uid() = parent_id)
  with check (auth.uid() = parent_id);

-- 5. game_sessions: Đối chiếu child_id thuộc về parent_id của người đang đăng nhập
drop policy if exists "game_sessions_owner_all" on public.game_sessions;
create policy "game_sessions_owner_all"
  on public.game_sessions
  for all
  using (
    exists (
      select 1 from public.children c
      where c.id = game_sessions.child_id and c.parent_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.children c
      where c.id = game_sessions.child_id and c.parent_id = auth.uid()
    )
  );

-- 6. interaction_events: Đối chiếu child_id thuộc về parent_id của người đang đăng nhập
drop policy if exists "interaction_events_owner_all" on public.interaction_events;
create policy "interaction_events_owner_all"
  on public.interaction_events
  for all
  using (
    exists (
      select 1 from public.children c
      where c.id = interaction_events.child_id and c.parent_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.children c
      where c.id = interaction_events.child_id and c.parent_id = auth.uid()
    )
  );

-- 7. ai_reports: Kiểm tra quyền sở hữu auth.uid() = parent_id cho cả 4 thao tác
drop policy if exists "ai_reports_owner_all" on public.ai_reports;
create policy "ai_reports_owner_all"
  on public.ai_reports
  for all
  using (auth.uid() = parent_id)
  with check (auth.uid() = parent_id);
