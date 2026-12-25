-- ============================================================================
-- BẠN ĐỒNG HÀNH NHÍ AI – TỆP NÂNG CẤP TÙY CHỌN v3.0 (supabase/migration_v3.sql)
-- Lưu ý: Ứng dụng đã hỗ trợ tương thích ngược 100% qua cột JSONB summary_metrics
-- nên bạn KHÔNG bắt buộc phải chạy tệp này. Nếu muốn mở rộng trực tiếp danh mục
-- mã trò chơi trên bảng game_sessions của Supabase Cloud, có thể chạy lệnh sau:
-- ============================================================================

alter table public.game_sessions
  drop constraint if exists game_sessions_game_type_check;

alter table public.game_sessions
  add constraint game_sessions_game_type_check
  check (game_type in (
    'emotion_detective',
    'social_story',
    'rule_switch',
    'routine_train',
    'chat_ball',
    'meaning_prism',
    'wind_chime'
  ));
