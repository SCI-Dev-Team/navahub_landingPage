// Turn a YouTube or Facebook link into an embeddable player URL.
// Only links recognised here are ever embedded, so an admin can't put an arbitrary
// website inside an <iframe> on the site.

export type VideoProvider = "youtube" | "facebook";

export type ParsedVideo = {
  provider: VideoProvider;
  /** URL for the <iframe> */
  embedUrl: string;
  /** Normal link to the video, for "Open on YouTube/Facebook" */
  watchUrl: string;
  /** A YouTube channel's live link (whatever the channel is streaming right now) */
  channelLive?: boolean;
};

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_CHANNEL = /^UC[A-Za-z0-9_-]{22}$/;

function youtube(id: string): ParsedVideo {
  return {
    provider: "youtube",
    // Privacy-enhanced mode: no YouTube cookies until the visitor presses play.
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
    watchUrl: `https://www.youtube.com/watch?v=${id}`,
  };
}

function youtubeChannelLive(channelId: string): ParsedVideo {
  return {
    provider: "youtube",
    embedUrl: `https://www.youtube.com/embed/live_stream?channel=${channelId}`,
    watchUrl: `https://www.youtube.com/channel/${channelId}/live`,
    channelLive: true,
  };
}

/**
 * Supported links:
 * - YouTube: youtube.com/watch?v=…, youtu.be/…, youtube.com/live/…, /shorts/…, /embed/…,
 *   and youtube.com/channel/UC…/live (the channel's current live stream)
 * - Facebook: public video, reel or live-video links (facebook.com/…/videos/…, /watch/?v=…,
 *   /reel/…, /share/v/…, fb.watch/…)
 */
export function parseVideoUrl(raw: string | undefined | null): ParsedVideo | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase().replace(/^(www|m|web|mobile)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be") {
    return YOUTUBE_ID.test(parts[0] ?? "") ? youtube(parts[0]) : null;
  }

  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parts[0] === "watch") {
      const id = url.searchParams.get("v") ?? "";
      return YOUTUBE_ID.test(id) ? youtube(id) : null;
    }
    if (parts[0] === "embed" && parts[1] === "live_stream") {
      const channel = url.searchParams.get("channel") ?? "";
      return YOUTUBE_CHANNEL.test(channel) ? youtubeChannelLive(channel) : null;
    }
    if (["embed", "live", "shorts", "v"].includes(parts[0] ?? "")) {
      return YOUTUBE_ID.test(parts[1] ?? "") ? youtube(parts[1]) : null;
    }
    if (parts[0] === "channel" && parts[2] === "live" && YOUTUBE_CHANNEL.test(parts[1] ?? "")) {
      return youtubeChannelLive(parts[1]);
    }
    return null;
  }

  if (host === "facebook.com" || host === "fb.com" || host === "fb.watch") {
    const path = url.pathname.toLowerCase();
    const isVideo =
      host === "fb.watch" ||
      /\/(videos|live_videos|reel|reels)\//.test(`${path}/`) ||
      /^\/share\/(v|r)\//.test(path) ||
      (/^\/watch\/?$/.test(path) && url.searchParams.has("v"));
    if (!isVideo) return null;
    url.hash = "";
    const href = url.toString();
    return {
      provider: "facebook",
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(href)}&show_text=false&width=1280`,
      watchUrl: href,
    };
  }

  return null;
}

export function providerName(provider: VideoProvider): string {
  return provider === "youtube" ? "YouTube" : "Facebook";
}
