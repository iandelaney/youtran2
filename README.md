# XP YouTube Transcriber (Vercel)

- Frontend: `public/`
- API: `GET /api/transcript`

## Local dev

```bash
npm install
npx vercel dev
```

Open http://localhost:3000

## Deploy

Push to GitHub, then import in Vercel and deploy.

## API

`GET /api/transcript?url=<youtube-url-or-id>&lang=en`

Returns:
- `items` (timestamped lines)
- `text` (plain transcript)
- `srt` (SRT subtitle format)
- `metadata` (title/author where available)
