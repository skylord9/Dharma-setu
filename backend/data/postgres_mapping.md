# JSON to PostgreSQL Mapping

- `users.json` -> `users`
  - `avatarUrl` -> `avatar_url`
  - `authProvider` -> `auth_provider`
  - `following`, `followers` stored as `jsonb`
- `posts.json` -> `posts`
  - `imageUrl` -> `image_url`
  - `likes`, `comments` stored as `jsonb`
- `bookings.json` -> `bookings`
  - `userName` -> `user_name`
  - `userEmail` -> `user_email`
  - `itemId` -> `item_id`
  - `itemName` -> `item_name`
  - `tierName` -> `tier_name`
  - `details` stored as `jsonb`
- `activity_log.json` -> `activity_logs`
- `user_preferences.json` -> `user_preferences`
  - `preferences` stored as `jsonb`
- `pending_temples.json` -> `pending_temples.payload`
- `events.json` -> `events.payload`
- `festivals.json` -> `festivals.payload`
- `yatras.json` -> `yatras.payload`

This mapping keeps API contracts stable while allowing relational indexing on high-traffic entities (`users`, `posts`, `bookings`).
