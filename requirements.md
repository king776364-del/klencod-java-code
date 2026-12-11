# Requirements for واتساب أبو يمن بلس

## Product request
Build an Arabic mobile messaging app with an original, appealing brand, international phone-number entry, Google/email login options, and automatic email verification after account creation. The app should store user data persistently in a database.

## Current product scope
The project uses the fixed Expo/React Native/TypeScript mobile starter with a managed server and MySQL-compatible database. The approved visual direction is «نعناع حديث», RTL-first, with a distinct geometric mark that does not copy WhatsApp's logo. The UI prototype includes phone/email entry, a demo verification step, conversations, messages, contacts, statuses, and account/privacy settings.

A database schema and authenticated per-user chat API are being added for persistent conversations/messages. Every database read or write must be scoped to the authenticated user's account. Never expose private chat records through a public endpoint or accept the demo OTP as proof of identity.

## Explicit limits until provider setup
The current `123456` code is only a local preview demonstration. No SMS or email is sent, Google OAuth is not connected, and the demo OTP does not create an authenticated account. Chat preview content is not a real conversation or a secure account. Do not write unauthenticated demo text to the shared database. The UI must make this limitation plain.

To enable production data persistence and registration, configure real phone/SMS, email verification, and Google OAuth providers, then connect their verified identity to the authenticated per-user API. Do not claim end-to-end encryption or full production security until it is implemented and reviewed. The app uses its own visual identity and does not use WhatsApp logo assets.