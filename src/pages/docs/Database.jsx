import { useLocale } from '../../contexts/LocaleContext';
const GROUPS = [
  {
    name: 'i18n (translations + content localization, added 2026-09-19)',
    tables: [
      { name: 'translations',  cols: 'id, lang_code, trans_key, trans_value, context, created_at, updated_at', notes: 'UI strings — serves both apps. ~2500 student keys + ~2500 admin keys across ar/en/ku' },
      { name: 'languages',     cols: 'code, name_en, name_ar, is_default, is_active, dir, sort_order',        notes: 'Available languages. ar has is_default=1. dir = rtl for ar/ku' },
    ],
  },
  {
    name: 'Marketplace (added 2026-09-18)',
    tables: [
      { name: 'marketplace_books',              cols: 'id, creator_id, grade_id, subject_id, title_ar/en/ku, description_ar/en, cover_url, price, currency, is_free, status, rejection_reason, commission_pct, submitted_at, approved_at, approved_by, is_featured, featured_rank, rating_avg, rating_count, wishlist_count, total_units, total_lessons, purchase_count, created_at, updated_at', notes: 'Books for sale' },
      { name: 'marketplace_book_units',         cols: 'id, book_id, code, title_ar/en/ku, description, icon_url, rank_order, created_at', notes: 'Book structure (mirrors school_units)' },
      { name: 'marketplace_book_lessons',       cols: 'id, unit_id, book_id, code, title_ar/en/ku, summary_ar, content_json, content_json_published, published_at, scheduled_publish_at, estimated_minutes, game_type, rank_order, status, is_preview, exercise_block_count, has_custom_layout, created_at, updated_at', notes: 'Lesson content — same block schema as school_lessons' },
      { name: 'marketplace_purchases',          cols: 'id, user_id, book_id, order_id, amount, currency, purchased_at', notes: 'Individual book purchases' },
      { name: 'marketplace_bundles',            cols: 'id, creator_id, title_ar/en, description_ar/en, cover_url, price, currency, status, total_books, purchase_count, rating_avg, rating_count, created_at, updated_at', notes: 'Multi-book deals' },
      { name: 'marketplace_bundle_items',       cols: 'bundle_id, book_id, rank_order', notes: 'Bundle membership' },
      { name: 'marketplace_bundle_purchases',   cols: 'id, user_id, bundle_id, order_id, amount, currency, purchased_at', notes: 'Bundle purchases' },
      { name: 'marketplace_reviews',            cols: 'id, book_id, user_id, rating 1-5, title, body, helpful_count, created_at, updated_at', notes: 'Only purchasers; cached to books.rating_avg' },
      { name: 'marketplace_review_votes',       cols: 'review_id, user_id, is_helpful, created_at', notes: 'Helpful toggle' },
      { name: 'marketplace_wishlist',           cols: 'user_id, book_id, created_at', notes: 'Save for later' },
      { name: 'marketplace_book_progress',      cols: 'user_id, book_id, lesson_id, progress_pct, last_read_at', notes: 'Continue reading' },
      { name: 'marketplace_book_views',         cols: 'id, book_id, user_id, ip_hash, created_at', notes: 'View dedup per user/ip per 24h' },
      { name: 'marketplace_book_stats_daily',   cols: 'book_id, stat_date, views, sales, revenue', notes: 'Rollup (nightly job optional)' },
      { name: 'marketplace_coupons',            cols: 'id, code, creator_id, book_id, discount_type, discount_value, max_uses, uses_count, min_purchase, starts_at, expires_at, is_active, created_at, updated_at', notes: 'Promo codes' },
      { name: 'marketplace_coupon_redemptions', cols: 'id, coupon_id, user_id, order_id, discount_amount, redeemed_at', notes: 'One per user per coupon' },
      { name: 'marketplace_refunds',            cols: 'id, order_id, book_id, buyer_id, creator_id, amount, currency, reason, refunded_by, refunded_at', notes: 'Audit log' },
      { name: 'creator_profiles',               cols: 'user_id, avatar_url, bio_ar/en, payout_method, payout_details, tax_id, verified, verified_at, verified_by, stripe_account_id, stripe_account_type, stripe_country, stripe_payouts_enabled, stripe_charges_enabled, stripe_details_submitted, stripe_onboarded_at, stripe_last_synced_at', notes: 'Teacher profile + Stripe Connect state' },
      { name: 'creator_earnings',               cols: 'id, creator_id, order_id, book_id, gross, commission, net, currency, paid_at, paid_by, payout_reference, created_at', notes: 'Revenue split per sale' },
      { name: 'teacher_applications',           cols: 'id, user_id, bio_ar/en, subject_expertise, grade_levels, sample_link, payout_method, payout_details, tax_id, status, rejection_reason, submitted_at, reviewed_at, reviewed_by', notes: 'Signup queue' },
      { name: 'marketplace_settings',           cols: 'id, default_commission_pct, min_price, max_price, currency, allow_free, require_verification, hero_headline_ar/en, hero_subtitle_ar/en, hero_cta_label_ar/en, hero_cta_url, hero_cover_url, updated_at', notes: 'Global config + hero overrides' },
    ],
  },

  {
    name: 'Users & auth',
    tables: [
      { name: 'users',              cols: 'id, username, email, password_hash, avatar, language, gems, hearts, created_at', notes: 'One row per account (student + admin both)' },
      { name: 'user_settings',      cols: 'user_id, theme, notifications_*, locale', notes: 'Preferences' },
      { name: 'user_2fa',           cols: 'user_id, secret, enabled', notes: 'TOTP two-factor' },
      { name: 'admin_2fa',          cols: 'admin_id, secret, enabled', notes: 'Separate for staff' },
      { name: 'push_tokens',        cols: 'user_id, token, platform, is_active', notes: 'FCM device tokens' },
    ],
  },
  {
    name: 'Learning (courses)',
    tables: [
      { name: 'courses',            cols: 'id, name, name_ar, language, language_ar, level, level_ar, description, description_ar, published', notes: '*_ar columns added 2026-09-19' },
      { name: 'units',              cols: 'id, course_id, title, title_ar, description, description_ar, rank_order', notes: '*_ar added 2026-09-19' },
      { name: 'lessons',            cols: 'id, unit_id, title, title_ar, description, description_ar, rank_order', notes: 'Course lessons. *_ar added 2026-09-19' },
      { name: 'exercises',          cols: 'id, lesson_id, type, question, options, correct_answer, hint, media_url', notes: '' },
      { name: 'practice_mistakes',  cols: 'id, user_id, exercise_id, lesson_id, course_id, user_answer, correct_answer, wrong_count, correct_streak, resolved', notes: 'SRS queue' },
      { name: 'learning_progress',  cols: 'user_id, course_id, completed_lessons, completed_units, total_xp, streak, hearts, last_activity', notes: 'Aggregate dashboard state' },
      { name: 'learning_events',    cols: 'id, user_id, event_type, course_id, unit_id, lesson_id, metadata, created_at', notes: 'Event log — powers "Today\'s goal"' },
      { name: 'activity_logs',      cols: 'id, user_id, action, details, created_at', notes: 'Feed + adventure trail' },
    ],
  },
  {
    name: 'School curriculum',
    tables: [
      { name: 'school_stages',             cols: 'id, code, rank_order', notes: 'KG, Primary, Secondary' },
      { name: 'school_grades',             cols: 'id, stage_id, code, rank_order, is_exam_year', notes: '' },
      { name: 'school_subjects',           cols: 'id, code, name_en, name_ar, name_ku, color, icon_url', notes: 'Subject palette lives here' },
      { name: 'school_terms',              cols: 'id, grade_id, subject_id, code, rank_order', notes: 'Arabic-2 / Term-1 etc.' },
      { name: 'school_units',              cols: 'id, term_id, code, title_en, title_ar, rank_order', notes: '' },
      { name: 'school_lessons',            cols: 'id, unit_id, code, title_en, title_ar, content_json, content_json_published, status, rank_order, has_custom_layout', notes: 'The lesson body lives in content_json' },
      { name: 'school_lesson_completions', cols: 'id, user_id, lesson_id, completed_at, score, passed, xp_earned, gems_earned, interactive_blocks_total, interactive_blocks_correct', notes: 'Persistent per-user completion record' },
      { name: 'lesson_block_answers',      cols: 'user_id, lesson_id, block_id, is_correct, answer_json, updated_at', notes: 'Per-block answers — powers retry/review' },
      { name: 'school_attempts',           cols: 'id, user_id, item_id, session_id, answer_json, is_correct, score, duration_ms, template_code', notes: 'Attempt log for exercise blocks' },
      { name: 'school_student_curriculum', cols: 'user_id, grade_id, branch_id, started_at', notes: 'Which grade the student is enrolled in' },
      { name: 'school_items',              cols: 'id, lesson_id, code, template_id, payload_json, difficulty, status', notes: 'Template-driven questions' },
      { name: 'school_template_schemas',   cols: 'id, code, name_en, genre, schema_json, scoring_json', notes: 'Question template catalog' },
      { name: 'school_mastery_states',     cols: 'user_id, skill_id, state, mastery_score, evidence_count', notes: 'Per-skill mastery' },
      { name: 'school_review_schedules',   cols: 'user_id, skill_id, due_at, interval_days, ease_factor, repetitions', notes: 'Spaced repetition' },
      { name: 'school_assessments',        cols: 'id, grade_id, subject_id, title, type, status', notes: 'Mock exams' },
      { name: 'school_assessment_attempts',cols: 'id, user_id, assessment_id, score, started_at, completed_at', notes: '' },
      { name: 'school_grade_band_configs', cols: 'id, grade_id, pass_threshold, require_summary_quiz', notes: 'Per-grade strictness (not yet wired)' },
    ],
  },
  {
    name: 'Adventure',
    tables: [
      { name: 'adventure_locations',         cols: 'id, code, name_en, name_ar, x, y, unlocks_json', notes: 'Map nodes' },
      { name: 'adventure_location_hotspots', cols: 'id, location_id, lesson_id, label', notes: 'Clickable spots inside a location' },
      { name: 'adventure_progress',          cols: 'user_id, current_location_id, steps_within_segment, unlocked_location_ids, last_advanced_at', notes: 'Where the avatar is' },
      { name: 'adventure_items',             cols: 'id, code, name_en, rarity, description', notes: 'Loot catalog' },
      { name: 'adventure_quests',            cols: 'id, code, title_en, reward_xp, reward_gems, reward_item_id', notes: '' },
      { name: 'user_adventure_inventory',    cols: 'user_id, item_id, quantity', notes: '' },
      { name: 'user_adventure_quests',       cols: 'user_id, quest_id, completed, reward_claimed', notes: '' },
      { name: 'adventure_unlocks',           cols: 'id, user_id, location_id, unlocked_at', notes: '' },
    ],
  },
  {
    name: 'Gamification',
    tables: [
      { name: 'quest_progress',      cols: 'id, user_id, quest_id, quest_date, current_value, completed, reward_claimed', notes: 'Daily quests' },
      { name: 'side_quest_progress', cols: 'id, user_id, quest_id, best_score, completed, attempts', notes: 'Side quests' },
      { name: 'user_achievements',   cols: 'user_id, achievement_id, unlocked_at', notes: '' },
      { name: 'achievements',        cols: 'id, code, name_en, description, icon', notes: '' },
      { name: 'user_leagues',        cols: 'user_id, league, week_start', notes: '' },
      { name: 'xp_rules',            cols: 'id, action, xp_value', notes: 'XP formula' },
      { name: 'gamification_settings',cols: 'id, key, value', notes: 'Global toggles' },
    ],
  },
  {
    name: 'Social',
    tables: [
      { name: 'chat_conversations', cols: 'id, type, title, created_at', notes: 'DM or group' },
      { name: 'chat_participants',  cols: 'conversation_id, user_id, joined_at', notes: '' },
      { name: 'chat_messages',      cols: 'id, conversation_id, sender_id, body, created_at', notes: '' },
      { name: 'chat_message_reads', cols: 'message_id, user_id, read_at', notes: '' },
      { name: 'friends',            cols: 'user_id, friend_id, status, created_at', notes: 'Bidirectional' },
      { name: 'user_blocks',        cols: 'user_id, blocked_id, created_at', notes: '' },
    ],
  },
  {
    name: 'Notifications',
    tables: [
      { name: 'notifications',             cols: 'id, user_id, type, category, title, body, icon, image_url, action_url, read_at, created_at', notes: 'The bell inbox' },
      { name: 'notification_preferences',  cols: 'user_id, category, push_enabled, in_app_enabled, email_enabled', notes: 'Per-category opt-in' },
      { name: 'notification_settings',     cols: 'id, enabled, streak_reminders_enabled, streak_reminder_hour, re_engagement_days', notes: 'Global config' },
      { name: 'notification_templates',    cols: 'key_name, category, title_en, title_ar, body_en, body_ar, icon, action_url, default_channels', notes: 'i18n templates with {var} placeholders' },
      { name: 'admin_notifications',       cols: 'id, title, body, target_audience, target_id, created_by, sent_at', notes: 'Broadcasts' },
    ],
  },
  {
    name: 'Content & misc',
    tables: [
      { name: 'translations',       cols: 'trans_key, lang_code, trans_value', notes: 'All i18n strings — key format: school.lesson.<id>.title' },
      { name: 'pages',              cols: 'id, slug, title_en, title_ar, body_md', notes: 'Legal / static pages' },
      { name: 'media_uploads',      cols: 'id, url, mime, size, uploaded_by', notes: 'Uploaded files' },
      { name: 'vocabulary',         cols: 'id, word, translation, language', notes: 'Course vocab list' },
      { name: 'radio_episodes',     cols: 'id, code, title, order_number', notes: '' },
      { name: 'radio_lines',        cols: 'id, episode_id, line_index, text, audio_url', notes: '' },
      { name: 'user_radio_progress',cols: 'id, user_id, episode_id, completed, last_line_index', notes: '' },
    ],
  },
];

export default function Database() {
  const { t } = useLocale();
  return (
    <div className="max-w-5xl mx-auto p-6 sm:p-8">
      <header className="mb-8">
        <div className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2">{t('admin.auto.docs')}</div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">{t('admin.auto.database')}</h1>
        <p className="mt-2 text-base text-zinc-600 max-w-2xl">
          Every table, grouped by domain. Column lists are abbreviated — full schema lives in the live database or a fresh{' '}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-mono">mysqldump --no-data</code>.
        </p>
      </header>

      {GROUPS.map((g) => (
        <section key={g.name} className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-3">{g.name}</h2>
          <div className="rounded-xl border border-zinc-200 bg-white divide-y divide-zinc-100">
            {g.tables.map((t) => (
              <div key={t.name} className="p-4">
                <code className="text-sm font-mono font-semibold text-zinc-900">{t.name}</code>
                <div className="mt-1.5 text-xs font-mono text-zinc-500 break-all">{t.cols}</div>
                {t.notes && <div className="mt-1.5 text-xs text-zinc-600">{t.notes}</div>}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
