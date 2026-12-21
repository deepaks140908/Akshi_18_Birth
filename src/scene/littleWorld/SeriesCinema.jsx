import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { ExternalLink, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const F4_YOUTUBE_ID = '2FlABhZaPqY';
const F4_YOUTUBE_URL = `https://www.youtube.com/watch?v=${F4_YOUTUBE_ID}`;

let ytApiPromise = null;
function loadYouTubeIframeApi() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      reject(new Error('YouTube API timeout'));
    }, 8000);

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      if (typeof prevReady === 'function') prevReady();
      resolve(window.YT);
    };

    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        window.clearTimeout(timeout);
        reject(new Error('Failed to load YouTube API'));
      };
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

/**
 * Zone 3: Series Addiction Cinema — Cozy miniature 3D cinema with
 * F4 Thailand: Boys Over Flowers TV screen, velvet sofa, popcorn bucket,
 * headphones, and floating movie tickets.
 */
const SeriesCinema = memo(function SeriesCinema({
  position = [2.6, -0.82, -87.6],
  isFocused = true,
  teddyHasPopcorn = false,
  onSelectZone,
}) {
  const { showWorldMessage } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(75);
  const [isMuted, setIsMuted] = useState(false);
  const [embedBlocked, setEmbedBlocked] = useState(false);
  const [popcornBounce, setPopcornBounce] = useState(false);

  const screenGlowRef = useRef();
  const popcornRef = useRef();
  const ticketsRef = useRef();
  const playerMountRef = useRef(null);
  const ytPlayerRef = useRef(null);

  // Strictly-clipped F4 Thailand: Boys Over Flowers TV canvas texture
  const { tvCanvas, tvTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 272;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    return { tvCanvas: canvas, tvTexture: tex };
  }, []);

  useEffect(() => {
    const ctx = tvCanvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 512, 272);
    if (isPlaying) {
      grad.addColorStop(0, '#1B1120');
      grad.addColorStop(0.5, '#3E1C33');
      grad.addColorStop(1, '#1A1828');
    } else {
      grad.addColorStop(0, '#121218');
      grad.addColorStop(1, '#1E1B24');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 272);

    // Subtle editorial gold border inside TV boundaries
    ctx.strokeStyle = isPlaying ? 'rgba(231, 204, 145, 0.72)' : 'rgba(231, 204, 145, 0.28)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 16, 476, 240);

    // Delicate star & petal accents
    ctx.fillStyle = isPlaying ? '#F5C85C' : '#80602F';
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦   ✿   ✦', 256, 56);

    // Main Series Branding
    ctx.fillStyle = isPlaying ? '#FFF3E2' : '#9B8E82';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('F4 THAILAND', 256, 126);

    ctx.fillStyle = isPlaying ? '#E7CC91' : '#7A6C5D';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('Boys Over Flowers', 256, 166);

    // Status pill
    ctx.fillStyle = isPlaying ? 'rgba(231, 204, 145, 0.2)' : 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.roundRect(166, 194, 180, 34, 17);
    ctx.fill();

    ctx.fillStyle = isPlaying ? '#F4DFA9' : '#B8ACA0';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(isPlaying ? '▶ NOW WATCHING' : '⏸ TAP TV TO PLAY', 256, 216);

    tvTexture.needsUpdate = true;
  }, [tvCanvas, tvTexture, isPlaying]);

  useEffect(() => {
    return () => {
      tvTexture.dispose();
    };
  }, [tvTexture]);

  // Mount & control the official YouTube IFrame Player only after user clicks Play/TV
  useEffect(() => {
    if (!isFocused || !hasStarted || embedBlocked) return undefined;
    const mountEl = playerMountRef.current;
    if (!mountEl) return undefined;

    let cancelled = false;
    let player = null;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !playerMountRef.current) return;
        player = new YT.Player(playerMountRef.current, {
          width: '100%',
          height: '100%',
          videoId: F4_YOUTUBE_ID,
          playerVars: {
            autoplay: 1,
            controls: 0,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              ytPlayerRef.current = event.target;
              event.target.setVolume(volume);
              if (isMuted) {
                event.target.mute();
              } else {
                event.target.unMute();
              }
              event.target.playVideo();
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === YT.PlayerState.PLAYING) {
                setIsPlaying(true);
              } else if (
                event.data === YT.PlayerState.PAUSED ||
                event.data === YT.PlayerState.ENDED
              ) {
                setIsPlaying(false);
              }
            },
            onError: () => {
              if (cancelled) return;
              setEmbedBlocked(true);
              setIsPlaying(false);
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          setEmbedBlocked(true);
          setIsPlaying(false);
        }
      });

    return () => {
      cancelled = true;
      if (ytPlayerRef.current && typeof ytPlayerRef.current.destroy === 'function') {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignore YouTube iframe teardown errors
        }
      }
      ytPlayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFocused, hasStarted, embedBlocked]);

  const handleTogglePlay = useCallback(
    (e) => {
      e?.stopPropagation?.();
      if (!isFocused) {
        onSelectZone?.();
        return;
      }
      if (embedBlocked) return;

      if (!hasStarted) {
        setHasStarted(true);
        setIsPlaying(true);
        showWorldMessage(
          'F4 Thailand: Official Trailer 🎬',
          'Playing inside the cozy cinema TV — teddy is watching with popcorn!',
          '#D6B779'
        );
        return;
      }

      const player = ytPlayerRef.current;
      if (player && typeof player.getPlayerState === 'function') {
        const state = player.getPlayerState();
        if (state === 1) {
          player.pauseVideo();
          setIsPlaying(false);
          showWorldMessage('TV Paused ⏸️', 'Quick popcorn break before resuming!', '#D6B779');
        } else {
          player.playVideo();
          setIsPlaying(true);
          showWorldMessage(
            'F4 Thailand: Official Trailer 🎬',
            'Cozy cinema lights on — teddy is enjoying F4 Thailand!',
            '#D6B779'
          );
        }
      } else {
        setIsPlaying((prev) => !prev);
      }
    },
    [embedBlocked, hasStarted, isFocused, onSelectZone, showWorldMessage]
  );

  const handleToggleMute = useCallback(
    (e) => {
      e.stopPropagation();
      const nextMuted = !isMuted;
      setIsMuted(nextMuted);
      const player = ytPlayerRef.current;
      if (player) {
        if (nextMuted) {
          player.mute?.();
        } else {
          player.unMute?.();
          player.setVolume?.(volume);
        }
      }
    },
    [isMuted, volume]
  );

  const handleVolumeChange = useCallback((e) => {
    e.stopPropagation();
    const nextVol = Number(e.target.value);
    setVolume(nextVol);
    const shouldMute = nextVol === 0;
    setIsMuted(shouldMute);
    const player = ytPlayerRef.current;
    if (player) {
      player.setVolume?.(nextVol);
      if (shouldMute) {
        player.mute?.();
      } else {
        player.unMute?.();
      }
    }
  }, []);

  useFrame(({ clock }, delta) => {
    if (!isFocused || prefersReducedMotion) return;
    const t = clock.getElapsedTime();

    if (screenGlowRef.current) {
      screenGlowRef.current.intensity = isPlaying ? 1.3 + Math.sin(t * 2.2) * 0.2 : 0.35;
    }
    if (popcornRef.current) {
      const targetY = popcornBounce ? 0.44 : 0.26;
      popcornRef.current.position.y = THREE.MathUtils.lerp(
        popcornRef.current.position.y,
        targetY,
        1 - Math.exp(-6 * delta)
      );
      if (popcornBounce && Math.abs(popcornRef.current.position.y - 0.44) < 0.02) {
        setPopcornBounce(false);
      }
    }
    if (ticketsRef.current) {
      ticketsRef.current.position.y = 1.25 + Math.sin(t * 1.4) * 0.05;
    }
  });

  return (
    <group
      position={position}
      onClick={(e) => {
        if (!isFocused && onSelectZone) {
          e.stopPropagation();
          onSelectZone();
        }
      }}
    >
      {/* Meadow Stone Cinema Terrace */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[2.15, 2.25, 0.18, 28]} />
        <meshStandardMaterial color="#A5CF85" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.12, 0.03, 6, 36]} />
        <meshStandardMaterial color="#916544" roughness={0.7} />
      </mesh>

      {/* Large Television Screen displaying Official F4 Thailand YouTube Trailer */}
      <group position={[0, 0.84, -0.95]} onClick={handleTogglePlay}>
        <RoundedBox args={[2.1, 1.18, 0.12]} radius={0.05}>
          <meshStandardMaterial color="#1C1922" roughness={0.3} metalness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.065]}>
          <planeGeometry args={[1.92, 1.08]} />
          <meshBasicMaterial map={tvTexture} />
        </mesh>

        {isFocused && (
          <Html
            transform
            distanceFactor={1}
            position={[0, 0, 0.068]}
            zIndexRange={[8, 4]}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '768px',
                height: '432px',
                aspectRatio: '16 / 9',
                overflow: 'hidden',
                borderRadius: '14px',
                position: 'relative',
                background: 'linear-gradient(135deg, #160F1D 0%, #2C1628 50%, #141320 100%)',
                boxShadow: 'inset 0 0 0 2px rgba(231, 204, 145, 0.32)',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                color: '#FFF3E2',
                userSelect: 'none',
              }}
            >
              {/* Official YouTube Embed Container (clipped strictly inside 16:9 TV screen) */}
              <div
                ref={playerMountRef}
                style={{
                  width: '100%',
                  height: '100%',
                  pointerEvents: hasStarted && !embedBlocked ? 'auto' : 'none',
                }}
              />

              {/* Click-to-Play Poster Overlay (No autoplay with sound) */}
              {!hasStarted && !embedBlocked && (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label="Play F4 Thailand official trailer"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    cursor: 'pointer',
                    background:
                      'radial-gradient(circle at center, rgba(62, 28, 51, 0.72) 0%, rgba(16, 12, 22, 0.94) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '14px',
                    color: '#FFF3E2',
                    padding: '24px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '15px',
                      letterSpacing: '0.24em',
                      color: '#E7CC91',
                      fontWeight: 600,
                    }}
                  >
                    OFFICIAL TRAILER
                  </span>
                  <span
                    style={{
                      fontFamily: 'Georgia, serif',
                      fontSize: '44px',
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      textShadow: '0 4px 18px rgba(0, 0, 0, 0.55)',
                    }}
                  >
                    F4 THAILAND
                  </span>
                  <span
                    style={{
                      fontFamily: 'Georgia, serif',
                      fontStyle: 'italic',
                      fontSize: '22px',
                      color: '#F4DFA9',
                      marginTop: '-6px',
                    }}
                  >
                    Boys Over Flowers
                  </span>
                  <span
                    style={{
                      marginTop: '10px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '12px 26px',
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, #E7CC91 0%, #C49A52 100%)',
                      color: '#1A1318',
                      fontWeight: 700,
                      fontSize: '17px',
                      boxShadow: '0 8px 24px rgba(231, 204, 145, 0.35)',
                    }}
                  >
                    <Play size={20} fill="#1A1318" />
                    Tap TV to Watch
                  </span>
                </button>
              )}

              {/* Blocked / Unavailable Embed Fallback */}
              {embedBlocked && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'radial-gradient(circle at center, rgba(44, 22, 40, 0.94) 0%, rgba(14, 11, 20, 0.98) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '14px',
                    padding: '28px',
                    textAlign: 'center',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'Georgia, serif',
                      fontSize: '30px',
                      fontWeight: 700,
                      color: '#F4DFA9',
                    }}
                  >
                    F4 Thailand: Boys Over Flowers
                  </span>
                  <span
                    style={{
                      fontSize: '16px',
                      color: '#E9DDC8',
                      maxWidth: '520px',
                      lineHeight: 1.45,
                    }}
                  >
                    YouTube embedding is blocked in this browser or network. Watch the official
                    trailer directly on YouTube:
                  </span>
                  <a
                    href={F4_YOUTUBE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '12px 24px',
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, #E7CC91 0%, #C49A52 100%)',
                      color: '#1A1318',
                      fontWeight: 700,
                      fontSize: '16px',
                      textDecoration: 'none',
                    }}
                  >
                    Open Official Video on YouTube
                    <ExternalLink size={18} />
                  </a>
                </div>
              )}

              {/* Interactive Play / Pause / Volume / YouTube Bar */}
              {!embedBlocked && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: '56px',
                    padding: '0 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px',
                    background:
                      'linear-gradient(to top, rgba(10, 8, 16, 0.94) 0%, rgba(10, 8, 16, 0.65) 70%, transparent 100%)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label={isPlaying ? 'Pause trailer' : 'Play trailer'}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '999px',
                        border: '1px solid rgba(231, 204, 145, 0.45)',
                        background: 'rgba(28, 22, 34, 0.9)',
                        color: '#F4DFA9',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      {isPlaying ? <Pause size={18} /> : <Play size={18} fill="#F4DFA9" />}
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={isMuted ? 'Unmute trailer' : 'Mute trailer'}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '999px',
                        border: '1px solid rgba(231, 204, 145, 0.35)',
                        background: 'rgba(28, 22, 34, 0.9)',
                        color: '#FFF3E2',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      aria-label="Trailer volume"
                      style={{
                        width: '110px',
                        accentColor: '#E7CC91',
                        cursor: 'pointer',
                      }}
                    />
                  </div>

                  <a
                    href={F4_YOUTUBE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 12px',
                      borderRadius: '999px',
                      border: '1px solid rgba(231, 204, 145, 0.35)',
                      background: 'rgba(28, 22, 34, 0.85)',
                      color: '#F4DFA9',
                      fontSize: '13px',
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                  >
                    YouTube
                    <ExternalLink size={13} />
                  </a>
                </div>
              )}
            </div>
          </Html>
        )}

        <pointLight
          ref={screenGlowRef}
          position={[0, 0, 0.65]}
          color="#E7CC91"
          intensity={isPlaying ? 1.3 : 0.35}
          distance={4.5}
          decay={2}
        />
      </group>

      {/* Cozy Velvet Sofa (resting cleanly on terrace) */}
      <group position={[0, 0.26, 0.55]}>
        <RoundedBox args={[1.45, 0.24, 0.65]} radius={0.06} receiveShadow>
          <meshStandardMaterial color="#542B39" roughness={0.7} />
        </RoundedBox>
        <RoundedBox args={[1.45, 0.42, 0.16]} radius={0.05} position={[0, 0.26, 0.24]}>
          <meshStandardMaterial color="#542B39" roughness={0.7} />
        </RoundedBox>
      </group>

      {/* Clickable Popcorn Bucket (hides when teddy picks it up) */}
      {!teddyHasPopcorn && (
        <group
          ref={popcornRef}
          position={[-0.95, 0.26, 0.45]}
          onClick={(e) => {
            e.stopPropagation();
            setPopcornBounce(true);
            showWorldMessage(
              'Popcorn Time 🍿',
              'No series marathon is complete without snacks!',
              '#E85D75'
            );
          }}
        >
          <mesh>
            <cylinderGeometry args={[0.18, 0.13, 0.34, 12]} />
            <meshStandardMaterial color="#E85D75" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <sphereGeometry args={[0.15, 10, 10]} />
            <meshStandardMaterial color="#FCE9C2" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* Clickable Headphones */}
      <group
        position={[0.98, 0.26, 0.48]}
        onClick={(e) => {
          e.stopPropagation();
          showWorldMessage(
            'Do Not Disturb 🎧',
            'Headphones on = officially in her own series universe!',
            '#D6B98C'
          );
        }}
      >
        <mesh rotation={[0, 0.3, 0]}>
          <torusGeometry args={[0.2, 0.035, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#D6B98C" metalness={0.75} roughness={0.25} />
        </mesh>
        {[-0.2, 0.2].map((x) => (
          <mesh key={x} position={[x, -0.02, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.08, 12]} />
            <meshStandardMaterial color="#542B39" />
          </mesh>
        ))}
      </group>

      {/* Floating Movie Tickets */}
      <group ref={ticketsRef} position={[1.1, 1.25, -0.4]}>
        <RoundedBox args={[0.36, 0.2, 0.02]} radius={0.02} rotation={[0.15, -0.3, 0.2]}>
          <meshStandardMaterial color="#D6B98C" emissive="#D6B98C" emissiveIntensity={0.35} />
        </RoundedBox>
      </group>

      <pointLight position={[0, 1.8, 0.8]} color="#D69A32" intensity={1.2} distance={8} decay={2} />
    </group>
  );
});

export default SeriesCinema;
