insert into auth.users (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data)
values
  ('00000000-0000-4000-8000-000000000001', 'arif@example.com', crypt('password123', gen_salt('bf')), now(), '{"username":"arif-hossain"}'),
  ('00000000-0000-4000-8000-000000000002', 'nadia@example.com', crypt('password123', gen_salt('bf')), now(), '{"username":"nadia-rahman"}'),
  ('00000000-0000-4000-8000-000000000003', 'samin@example.com', crypt('password123', gen_salt('bf')), now(), '{"username":"samin-khan"}'),
  ('00000000-0000-4000-8000-000000000004', 'maliha@example.com', crypt('password123', gen_salt('bf')), now(), '{"username":"maliha-akter"}')
on conflict (id) do nothing;

insert into public.profiles (
  id,
  username,
  display_name,
  bio,
  aura,
  preparing_for,
  board,
  group_name,
  onboarding_completed
)
values
  ('00000000-0000-4000-8000-000000000001', 'arif-hossain', 'Arif Hossain', 'SSC science student collecting clean notes and short explanations.', 1240, 'SSC', 'Dhaka', 'Science', true),
  ('00000000-0000-4000-8000-000000000002', 'nadia-rahman', 'Nadia Rahman', 'HSC ICT and admission math helper.', 2310, 'HSC', 'Dhaka', 'Science', true),
  ('00000000-0000-4000-8000-000000000003', 'samin-khan', 'Samin Khan', 'BCS current affairs tracker. Keeps posts short.', 1875, 'BCS', 'Not applicable', 'Not applicable', true),
  ('00000000-0000-4000-8000-000000000004', 'maliha-akter', 'Maliha Akter', 'Admission candidate saving model tests and resource links.', 880, 'Admission', 'Not applicable', 'Science', true)
on conflict (id) do nothing;

insert into public.spaces (id, name, slug, description)
values
  ('01000000-0000-4000-8000-000000000001', 'School', 'school', 'School-level discussions and resources.'),
  ('01000000-0000-4000-8000-000000000002', 'SSC', 'ssc', 'SSC discussion, resources, and questions.'),
  ('01000000-0000-4000-8000-000000000003', 'HSC', 'hsc', 'HSC discussion, resources, and questions.'),
  ('01000000-0000-4000-8000-000000000004', 'Admission', 'admission', 'Admission test preparation.'),
  ('01000000-0000-4000-8000-000000000005', 'BCS', 'bcs', 'BCS preparation.'),
  ('01000000-0000-4000-8000-000000000006', 'Job Exam', 'job-exam', 'Job exam preparation.'),
  ('01000000-0000-4000-8000-000000000007', 'Materials', 'materials', 'External study materials.'),
  ('01000000-0000-4000-8000-000000000008', 'Memes', 'memes', 'Study humor with rules.'),
  ('01000000-0000-4000-8000-000000000009', 'Useful Links', 'useful-links', 'Curated useful links.'),
  ('01000000-0000-4000-8000-000000000010', 'YouTube Playlists', 'youtube-playlists', 'Curated videos and playlists.'),
  ('01000000-0000-4000-8000-000000000011', 'Drive Links', 'drive-links', 'Public Drive resources.'),
  ('01000000-0000-4000-8000-000000000012', 'Question Bank', 'question-bank', 'Question discussions.')
on conflict (slug) do nothing;

insert into public.subspaces (
  id,
  name,
  slug,
  description,
  owner_id,
  visibility,
  posting_mode,
  join_mode,
  rules,
  join_questions,
  weekly_visitors,
  weekly_contributions
)
values
  ('10000000-0000-4000-8000-000000000001', 'SSC Help', 'ssc-help', 'Board-friendly SSC help, solved questions, and short explanations.', '00000000-0000-4000-8000-000000000001', 'public', 'open', 'open', '["Mention chapter and board year when asking.", "Use source links for resources.", "Keep answers concise and useful."]', '[]', 18420, 942),
  ('10000000-0000-4000-8000-000000000002', 'HSC Physics', 'hsc-physics', 'HSC physics questions, derivations, model-test discussion, and resource cards.', '00000000-0000-4000-8000-000000000002', 'public', 'open', 'open', '["Show formula steps.", "Use the Question flair for unsolved problems.", "No copied paid notes."]', '[]', 12900, 688),
  ('10000000-0000-4000-8000-000000000003', 'BCS Preliminary', 'bcs-preliminary', 'BCS preliminary current affairs, GK, and MCQ discussion.', '00000000-0000-4000-8000-000000000003', 'public', 'open', 'open', '["Add sources for current affairs.", "Avoid party campaigning.", "Keep recap posts dated."]', '[]', 16780, 520),
  ('10000000-0000-4000-8000-000000000004', 'Admission Prep', 'admission-prep', 'Admission math, physics, chemistry, and timed practice threads.', '00000000-0000-4000-8000-000000000004', 'restricted', 'approval_required', 'open', '["Show reasoning, not only answers.", "No leaked private exam papers.", "Use Model Test flair for timed sets."]', '[]', 22100, 1104),
  ('10000000-0000-4000-8000-000000000005', 'Study Memes', 'study-memes', 'Light study humor with compact media cards and clear moderation.', '00000000-0000-4000-8000-000000000001', 'public', 'open', 'open', '["No harassment.", "No exam leaks.", "Use supported media providers."]', '[]', 9100, 730),
  ('10000000-0000-4000-8000-000000000006', 'Useful Drive Links', 'useful-drive-links', 'Public Google Drive links, PDFs, notes, and external resources.', '00000000-0000-4000-8000-000000000002', 'public', 'open', 'open', '["Use public or owned links only.", "Describe what the link contains.", "Do not upload big files to Qsouce."]', '[]', 24410, 1330),
  ('10000000-0000-4000-8000-000000000007', 'YouTube Playlists', 'youtube-playlists', 'Curated public videos and playlists for revision and lectures.', '00000000-0000-4000-8000-000000000002', 'public', 'open', 'open', '["Mention subject and level.", "No misleading descriptions.", "Unsupported videos become link cards."]', '[]', 11220, 394),
  ('10000000-0000-4000-8000-000000000008', 'Question Bank', 'question-bank', 'Question papers, model tests, and solved-answer discussions.', '00000000-0000-4000-8000-000000000003', 'private', 'approval_required', 'request_required', '["State target exam and time limit.", "Respect copyright.", "Add answer keys when available."]', '["Which exam are you preparing for?", "Which subjects should moderators prioritize?", "How many tests can you attempt weekly?"]', 7820, 410)
on conflict (id) do nothing;

insert into public.subspace_spaces (subspace_id, space_id)
values
  ('10000000-0000-4000-8000-000000000001', '01000000-0000-4000-8000-000000000001'),
  ('10000000-0000-4000-8000-000000000001', '01000000-0000-4000-8000-000000000002'),
  ('10000000-0000-4000-8000-000000000001', '01000000-0000-4000-8000-000000000012'),
  ('10000000-0000-4000-8000-000000000002', '01000000-0000-4000-8000-000000000003'),
  ('10000000-0000-4000-8000-000000000002', '01000000-0000-4000-8000-000000000012'),
  ('10000000-0000-4000-8000-000000000003', '01000000-0000-4000-8000-000000000005'),
  ('10000000-0000-4000-8000-000000000003', '01000000-0000-4000-8000-000000000006'),
  ('10000000-0000-4000-8000-000000000004', '01000000-0000-4000-8000-000000000004'),
  ('10000000-0000-4000-8000-000000000004', '01000000-0000-4000-8000-000000000012'),
  ('10000000-0000-4000-8000-000000000005', '01000000-0000-4000-8000-000000000008'),
  ('10000000-0000-4000-8000-000000000006', '01000000-0000-4000-8000-000000000007'),
  ('10000000-0000-4000-8000-000000000006', '01000000-0000-4000-8000-000000000011'),
  ('10000000-0000-4000-8000-000000000007', '01000000-0000-4000-8000-000000000009'),
  ('10000000-0000-4000-8000-000000000007', '01000000-0000-4000-8000-000000000010'),
  ('10000000-0000-4000-8000-000000000008', '01000000-0000-4000-8000-000000000012')
on conflict do nothing;

insert into public.subspace_subjects (subspace_id, subject)
values
  ('10000000-0000-4000-8000-000000000001', 'Math'),
  ('10000000-0000-4000-8000-000000000001', 'Physics'),
  ('10000000-0000-4000-8000-000000000001', 'Chemistry'),
  ('10000000-0000-4000-8000-000000000002', 'Physics'),
  ('10000000-0000-4000-8000-000000000002', 'Math'),
  ('10000000-0000-4000-8000-000000000003', 'GK'),
  ('10000000-0000-4000-8000-000000000003', 'Current Affairs'),
  ('10000000-0000-4000-8000-000000000004', 'Math'),
  ('10000000-0000-4000-8000-000000000004', 'Physics'),
  ('10000000-0000-4000-8000-000000000004', 'Chemistry'),
  ('10000000-0000-4000-8000-000000000005', 'Other'),
  ('10000000-0000-4000-8000-000000000006', 'ICT'),
  ('10000000-0000-4000-8000-000000000006', 'Chemistry'),
  ('10000000-0000-4000-8000-000000000007', 'Physics'),
  ('10000000-0000-4000-8000-000000000007', 'ICT'),
  ('10000000-0000-4000-8000-000000000008', 'Math'),
  ('10000000-0000-4000-8000-000000000008', 'GK')
on conflict do nothing;

insert into public.subspace_members (subspace_id, user_id, role, status)
values
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'owner', 'active'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'mod', 'active'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002', 'owner', 'active'),
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000003', 'owner', 'active'),
  ('10000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000004', 'owner', 'active'),
  ('10000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000001', 'owner', 'active'),
  ('10000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000002', 'owner', 'active'),
  ('10000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000002', 'owner', 'active'),
  ('10000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000003', 'owner', 'active')
on conflict do nothing;

insert into public.subspace_moderators (subspace_id, user_id, permissions)
values
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', '{"posts":true,"reports":true,"members":false}'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', '{"posts":true,"reports":true,"members":false}'),
  ('10000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000004', '{"posts":true,"reports":true,"members":true}')
on conflict do nothing;

insert into public.post_flairs (id, subspace_id, name, color)
values
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Solved', '#55b879'),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Board Question', '#f0932b'),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000002', 'Mechanics', '#d87a18'),
  ('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000003', 'Daily Recap', '#8ab4f8'),
  ('30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000004', 'Model Test', '#f0932b'),
  ('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000005', 'Exam Week', '#d87a18'),
  ('30000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000006', 'Drive', '#55b879'),
  ('30000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000007', 'Playlist', '#e05757')
on conflict do nothing;

insert into public.posts (
  id,
  subspace_id,
  author_id,
  type,
  title,
  body_json,
  flair_id,
  status,
  solved,
  pinned,
  locked,
  views_count,
  score,
  created_at
)
values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'question', 'Why does this SSC lens problem change sign halfway?', '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"I used the lens formula but the board solution flips the sign convention. Can someone check the setup?"}]}]}', '30000000-0000-4000-8000-000000000002', 'published', false, true, false, 1840, 92, now() - interval '2 hours'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002', 'question', 'Projectile motion shortcut for HSC model test', '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Here is a compact approach for range and maximum height questions in timed sets."}]}]}', '30000000-0000-4000-8000-000000000003', 'published', true, false, false, 3120, 176, now() - interval '8 hours'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000003', 'text', 'Current affairs recap for BCS preliminary', '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Add official source links in comments and keep summaries short."}]}]}', '30000000-0000-4000-8000-000000000004', 'published', false, false, false, 2140, 144, now() - interval '4 hours'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000004', 'notice', 'Daily 20-minute admission math set', '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Set one covers quadratic equations and coordinate geometry. Post your method in comments."}]}]}', '30000000-0000-4000-8000-000000000005', 'pending', false, true, false, 3980, 187, now() - interval '13 hours'),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000001', 'meme', 'Result day browser refresh loop', '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"A light exam-week post. Keep comments kind."}]}]}', '30000000-0000-4000-8000-000000000006', 'published', false, false, false, 2640, 118, now() - interval '5 hours'),
  ('20000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000002', 'resource', 'Chemistry organic reaction map for HSC second paper', '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"External PDF link with a clean reaction pathway map. Views only; no downloads tracked."}]}]}', '30000000-0000-4000-8000-000000000007', 'published', false, true, false, 4890, 264, now() - interval '22 hours'),
  ('20000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000002', 'video', 'HSC physics vectors and projectile playlist', '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Useful for quick revision before model tests. Video embeds require a tap in low-data mode."}]}]}', '30000000-0000-4000-8000-000000000008', 'published', false, false, false, 3120, 176, now() - interval '30 hours')
on conflict (id) do nothing;

insert into public.post_embeds (
  post_id,
  type,
  provider,
  original_url,
  embed_url,
  thumbnail_url,
  title,
  description,
  aspect_ratio,
  status,
  metadata
)
values
  ('20000000-0000-4000-8000-000000000005', 'image', 'Imgur', 'https://i.imgur.com/example.webp', null, 'https://i.imgur.com/example.webp', 'Result day refresh loop', 'Seed image preview; replace with a real supported link in production.', 1.3333, 'active', '{"seed":true}'),
  ('20000000-0000-4000-8000-000000000006', 'resource', 'PDF', 'https://example.com/hsc-organic-map.pdf', null, null, 'Organic reaction map', 'External PDF link shared as resource metadata.', null, 'active', '{"seed":true}'),
  ('20000000-0000-4000-8000-000000000007', 'video', 'YouTube', 'https://www.youtube.com/playlist?list=PLDEVSEED', 'https://www.youtube-nocookie.com/embed/videoseries?list=PLDEVSEED', null, 'HSC vectors playlist', 'Public YouTube playlist seed resource.', 1.7778, 'active', '{"seed":true}')
on conflict do nothing;

insert into public.resource_meta (
  post_id,
  resource_type,
  subject,
  level,
  board,
  year,
  external_url
)
values
  ('20000000-0000-4000-8000-000000000006', 'notes_pdf', 'Chemistry', 'HSC', 'Dhaka', 2026, 'https://example.com/hsc-organic-map.pdf'),
  ('20000000-0000-4000-8000-000000000007', 'youtube_playlist', 'Physics', 'HSC', 'Not applicable', 2026, 'https://www.youtube.com/playlist?list=PLDEVSEED')
on conflict (post_id) do nothing;

insert into public.comments (
  id,
  post_id,
  author_id,
  body_json,
  status,
  score,
  created_at
)
values
  ('40000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Use Cartesian sign convention first; your object distance should be negative."}]}]}', 'published', 34, now() - interval '1 hour'),
  ('40000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"This shortcut is good for timed practice; add one diagram for clarity."}]}]}', 'published', 18, now() - interval '5 hours'),
  ('40000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000002', '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Please add official source links for the economy points."}]}]}', 'published', 12, now() - interval '2 hours')
on conflict (id) do nothing;

update public.posts
set best_comment_id = '40000000-0000-4000-8000-000000000001', solved = true
where id = '20000000-0000-4000-8000-000000000001';

update public.comments
set best_answer = true
where id = '40000000-0000-4000-8000-000000000001';

insert into public.follows (follower_id, following_user_id)
values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002'),
  ('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000003')
on conflict do nothing;

insert into public.subspace_follows (user_id, subspace_id)
values
  ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000006'),
  ('00000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002'),
  ('00000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004')
on conflict do nothing;

insert into public.space_follows (user_id, space_id)
values
  ('00000000-0000-4000-8000-000000000001', '01000000-0000-4000-8000-000000000002'),
  ('00000000-0000-4000-8000-000000000002', '01000000-0000-4000-8000-000000000003'),
  ('00000000-0000-4000-8000-000000000004', '01000000-0000-4000-8000-000000000004')
on conflict do nothing;

insert into public.saved_posts (user_id, post_id)
values
  ('00000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000006'),
  ('00000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000007'),
  ('00000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000002')
on conflict do nothing;

insert into public.notifications (id, user_id, type, title, body, target_url, read)
values
  ('50000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'reply', 'New answer on your physics question', 'Nadia marked the sign convention step.', '/s/ssc-help/post/20000000-0000-4000-8000-000000000001', false),
  ('50000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000004', 'post_status', 'Admission Prep post pending review', 'A moderator will review your model-test notice.', '/s/admission-prep', false)
on conflict (id) do nothing;

insert into public.join_requests (id, subspace_id, user_id, answers, status)
values
  ('60000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000004', '["Admission", "Math and Physics", "Three tests weekly"]', 'pending')
on conflict (id) do nothing;

insert into public.mod_actions (id, subspace_id, moderator_id, action, target_type, target_id, reason)
values
  ('70000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000003', 'queue_seeded', 'join_request', '60000000-0000-4000-8000-000000000001', 'Dev seed moderation queue item.')
on conflict (id) do nothing;

insert into public.user_preferences (user_id, theme, compact_mode, low_data_mode, reduce_motion, autoplay_embeds, default_feed_sort, notification_settings)
values
  ('00000000-0000-4000-8000-000000000001', 'dark', true, true, false, false, 'best', '{"replies":true,"mentions":true,"digest_weekly":true}'),
  ('00000000-0000-4000-8000-000000000002', 'dark', true, false, false, false, 'hot', '{"replies":true,"mentions":true,"mod_queue":true}'),
  ('00000000-0000-4000-8000-000000000003', 'dark', true, true, false, false, 'new', '{"replies":true,"mentions":true,"mod_queue":true}'),
  ('00000000-0000-4000-8000-000000000004', 'dark', true, true, false, false, 'following', '{"replies":true,"mentions":true,"post_status":true}')
on conflict (user_id) do nothing;

insert into public.app_changelog (id, version, title, body)
values
  ('80000000-0000-4000-8000-000000000001', '0.1.0-mvp', 'Qsouce MVP seed', 'Initial schema, private RLS helpers, feeds, moderation queue, and resource metadata.')
on conflict (id) do nothing;
