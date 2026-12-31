import { useEffect, useRef, useState } from 'react';

/**
 * 详情页音频条。素材未到位时显示"待补"静态态；
 * 传入 src 后立即变成可播放控件，不需要改调用方。
 */
export default function AudioBar({ src, title = '' }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);

  useEffect(() => {
    setPlaying(false);
    setCur(0);
    setDur(0);
  }, [src]);

  const fmt = (s) => {
    if (!Number.isFinite(s) || s <= 0) return '00:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      el.play().catch(() => setPlaying(false));
    }
  };

  const seek = (e) => {
    const el = audioRef.current;
    if (!el || !dur) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    el.currentTime = ratio * dur;
    setCur(el.currentTime);
  };

  if (!src) {
    return (
      <div className="dt-audio empty">
        <span className="dt-audio-btn" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
        </span>
        <div className="dt-audio-main">
          <span className="dt-audio-title">声音档案</span>
          <span className="dt-audio-hint">讲解与音效待补，素材到位后此处可直接播放</span>
        </div>
        <span className="dt-audio-time">--:--</span>
      </div>
    );
  }

  return (
    <div className={`dt-audio${playing ? ' playing' : ''}`}>
      <button className="dt-audio-btn" onClick={toggle} aria-label={playing ? '暂停' : '播放'}>
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
        )}
      </button>
      <div className="dt-audio-main">
        <span className="dt-audio-title">{title || '声音档案'}</span>
        <div
          className="dt-audio-track"
          role="slider"
          tabIndex={0}
          aria-label="播放进度"
          aria-valuemin={0}
          aria-valuemax={Math.round(dur)}
          aria-valuenow={Math.round(cur)}
          onClick={seek}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') audioRef.current.currentTime += 5;
            if (e.key === 'ArrowLeft') audioRef.current.currentTime -= 5;
          }}
        >
          <span className="dt-audio-fill" style={{ width: `${dur ? (cur / dur) * 100 : 0}%` }} />
        </div>
      </div>
      <span className="dt-audio-time">{fmt(cur)} / {fmt(dur)}</span>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setCur(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
      />
    </div>
  );
}
