
# Vikunja Homedroid

Self-hosted Vikunja deployment for Homedroid on Linux ARM64.

## Architecture

- Node.js deployment launcher
- Official Vikunja ARM64 binary
- SQLite database
- Local attachment storage
- No PostgreSQL or Redis

## Build

npm install
npm run build

## Start

npm start

## Persistent storage

Database:
~/appdata/vikunja/vikunja.db

Attachments:
~/appdata/vikunja/files/

## Port

3003
