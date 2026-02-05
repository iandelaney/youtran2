import { YouTubeTranscriptApi } from "youtube-transcript-ts";

const api = new YouTubeTranscriptApi({
  cache: { enabled: true, maxAge: 60 * 60 * 1000 }, // 1 hour
  logger: { enabled: false },
});

export default async function handler(req, res) {
  try {
    const { url, lang = "en" } = req.query || {};
    if (!url) {
      return res.status(400).json({ error: "Missing ?url=" });
    }

    const requested = String(lang);
    const langs = requested.toLowerCase().startsWith("en") ? [requested] : [requested, "en"];

    const response = await api.fetchTranscript(String(url), langs);

    const snippets = response?.transcript?.snippets || [];
    const items = snippets.map((s) => ({
      text: s.text,
      offset: Math.round((s.start ?? 0) * 1000),
      duration: Math.round((s.duration ?? 0) * 1000),
    }));

    const text = items.map((x) => x.text).join(" ").replace(/\s+/g, " ").trim();

    const fmt = (ms) => {
      const total = Math.max(0, Math.floor(ms));
      const hh = String(Math.floor(total / 3600000)).padStart(2, "0");
      const mm = String(Math.floor((total % 3600000) / 60000)).padStart(2, "0");
      const ss = String(Math.floor((total % 60000) / 1000)).padStart(2, "0");
      const mmm = String(total % 1000).padStart(3, "0");
      return `${hh}:${mm}:${ss},${mmm}`;
    };

    const srt = items
      .map((x, i) => {
        const start = x.offset;
        const end = x.offset + x.duration;
        return `${i + 1}\n${fmt(start)} --> ${fmt(end)}\n${x.text}\n`;
      })
      .join("\n");

    const metadata = response?.metadata
      ? {
          title: response.metadata.title,
          author: response.metadata.author,
          channel_id: response.metadata.channel_id,
        }
      : undefined;

    return res.status(200).json({
      lang: response?.transcript?.language || requested,
      items,
      text,
      srt,
      metadata,
    });
  } catch (e) {
    return res.status(404).json({
      error: "Transcript not available for this video (or blocked/disabled).",
      details: String(e?.message ?? e),
    });
  }
}
