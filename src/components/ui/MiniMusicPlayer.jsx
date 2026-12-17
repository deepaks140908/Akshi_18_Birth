import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useAmbientAudio } from '../../hooks/useAmbientAudio';

/**
 * Miniature 3D-styled Royal Golden Gala music player.
 * Never autoplays before user interaction; stays optional and non-blocking.
 */
export default function MiniMusicPlayer() {
  const { isAudioEnabled, toggleAudio, currentMoodLabel } = useAmbientAudio();

  return (
    <div
      className={`mini-music-player no-magic-touch ${isAudioEnabled ? 'is-playing' : ''}`}
      role="region"
      aria-label="Ambient music player"
    >
      <div className="mini-disc-3d" aria-hidden="true">
        <span className="mini-disc-ring" />
        <span className="mini-disc-core" />
      </div>

      <div className="mini-player-meta">
        <span className="mini-player-track">{currentMoodLabel}</span>
        <span className="mini-player-status">
          {isAudioEnabled ? 'Playing' : 'Paused · Tap to play'}
        </span>
      </div>

      <button
        type="button"
        className="mini-player-btn"
        onClick={toggleAudio}
        aria-label={isAudioEnabled ? 'Pause ambient music' : 'Play ambient music'}
      >
        {isAudioEnabled ? <Pause size={15} /> : <Play size={15} />}
      </button>

      <button
        type="button"
        className="mini-player-btn is-mute"
        onClick={toggleAudio}
        aria-label={isAudioEnabled ? 'Mute audio' : 'Unmute audio'}
      >
        {isAudioEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
      </button>
    </div>
  );
}
