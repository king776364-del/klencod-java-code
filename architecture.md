# Architecture for واتساب أبو يمن بلس

## Product and design
The approved direction is «نعناع حديث»: an Arabic RTL messaging app with an independent geometric mark inspired by Yemeni window/star geometry, not a copy of WhatsApp branding. Deep mint `#287A68`, pale mint `#E5F1EC`, warm white surfaces, and sand `#E5B65C` accents express warmth and clarity. A compact top bar, scrollable content, and thumb-friendly bottom navigation support portrait use. Typography uses the system's Arabic sans fallback until the selected Cairo font is bundled.

The visual character is welcoming, calm, and candid. Motion is short and restrained, with direct feedback for taps, filters, and local demo message sending. A visible demo label prevents simulated verification or messaging from being mistaken for a real service.

## Architecture
The fixed Expo Router / React Native / TypeScript mobile starter serves the client. It includes an Express/tRPC API and a managed MySQL-compatible database. The schema adds `chat_threads` and `chat_messages` with owner foreign keys and indexes; authenticated tRPC procedures list/create threads and list/save messages. Every query is filtered by the verified server-side user ID. Database records are private and cascade with the account.

The UI's phone/email/Google choices remain a non-authenticated prototype: `123456` is preview-only, no SMS/email is sent, and Google OAuth is not connected. Because a demo OTP cannot establish identity, demo message input must not be written to the shared database. Once real authentication providers are configured, the same authenticated API can persist each account's chats. Do not imply end-to-end encryption before implementation and review.
