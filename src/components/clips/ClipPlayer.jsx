import { adminText, useAdminText } from "../../i18n/adminText";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { mediaUrl } from '../../api/clipsApi';

// ── YouTube IFrame API, loaded once for the whole app ───────────────
let ytReady;
function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!ytReady) {
    ytReady = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      document.head.appendChild(s);
    });
  }
  return ytReady;
}

/**
 * Plays a YouTube video (privacy-enhanced embed) or an uploaded file and
 * can play an exact [startMs, endMs) range. Imperative API via ref:
 *   playRange(startMs, endMs), play(), pause(), seek(ms), currentMs(), setRate(r)
 * `onTime(ms)` fires ~10×/s while playing (used by the line editor).
 */
const ClipPlayer = forwardRef(function ClipPlayer({ video, onTime, className = '' }, ref) {
  useAdminText();

  const hostRef = useRef(null);
  const ytRef = useRef(null);
  const fileRef = useRef(null);
  const stopAtRef = useRef(null);
  const [error, setError] = useState(null);

  const isYouTube = video?.source === 'youtube';

  useEffect(() => {
    if (!isYouTube || !video?.youtube_id) return undefined;
    let cancelled = false;
    setError(adminText(null));
    loadYouTubeApi().then((YT) => {
      if (cancelled || !hostRef.current) return;
      hostRef.current.innerHTML = '<div></div>';
      ytRef.current = new YT.Player(hostRef.current.firstChild, {
        host: 'https://www.youtube-nocookie.com',
        videoId: video.youtube_id,
        width: '100%',
        height: '100%',
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, cc_load_policy: 0 },
        events: {
          onError: (e) => setError(adminText(e.data === 101 || e.data === 150
            ? 'The owner does not allow this video to be embedded — choose another video.'
            : 'This video could not be played.')),
        },
      });
    });
    return () => {
      cancelled = true;
      try { ytRef.current?.destroy(); } catch { /* already gone */ }
      ytRef.current = null;
    };
  }, [isYouTube, video?.youtube_id]);

  // Time ticker: stop at the end of a range and report the playhead.
  useEffect(() => {
    const id = setInterval(() => {
      const ms = currentMs();
      if (ms == null) return;
      if (stopAtRef.current != null && ms >= stopAtRef.current) {
        stopAtRef.current = null;
        pause();
      }
      if (isPlaying()) onTime?.(ms);
    }, 100);
    return () => clearInterval(id);
  });

  function currentMs() {
    if (isYouTube) {
      const t = ytRef.current?.getCurrentTime?.();
      return typeof t === 'number' ? Math.round(t * 1000) : null;
    }
    return fileRef.current ? Math.round(fileRef.current.currentTime * 1000) : null;
  }
  function isPlaying() {
    if (isYouTube) return ytRef.current?.getPlayerState?.() === 1;
    return fileRef.current ? !fileRef.current.paused : false;
  }
  function seek(ms) {
    if (isYouTube) ytRef.current?.seekTo?.(ms / 1000, true);
    else if (fileRef.current) fileRef.current.currentTime = ms / 1000;
  }
  function play() {
    if (isYouTube) ytRef.current?.playVideo?.();
    else fileRef.current?.play?.().catch(() => {});
  }
  function pause() {
    if (isYouTube) ytRef.current?.pauseVideo?.();
    else fileRef.current?.pause?.();
  }

  useImperativeHandle(ref, () => ({
    playRange(startMs, endMs) {
      stopAtRef.current = endMs ?? null;
      seek(startMs);
      play();
    },
    play() { stopAtRef.current = null; play(); },
    pause,
    seek,
    currentMs,
    setRate(r) {
      if (isYouTube) ytRef.current?.setPlaybackRate?.(r);
      else if (fileRef.current) fileRef.current.playbackRate = r;
    },
  }));

  if (!video) return null;
  return (
    <div className={`relative aspect-video w-full overflow-hidden rounded-xl bg-black ${className}`}>
      {isYouTube ? (
        <div ref={hostRef} className="absolute inset-0 [&>*]:h-full [&>*]:w-full" />
      ) : (
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <video
          ref={fileRef}
          src={mediaUrl(video.media_url)}
          controls
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full"
          onError={() => setError(adminText('The uploaded file could not be played.'))}
        />
      )}
      {error && (
        <div className="absolute inset-x-0 bottom-0 bg-red-600/90 px-3 py-2 text-xs font-medium text-white">{error}</div>
      )}
    </div>
  );
});

export default ClipPlayer;
