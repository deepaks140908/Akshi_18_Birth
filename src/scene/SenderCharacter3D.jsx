import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';

const CAGE_POS = new THREE.Vector3(1.45, -0.74, -116.35);
const PARROT_IN_CAGE = new THREE.Vector3(1.45, -0.14, -116.35);
const PARROT_ON_DESK = new THREE.Vector3(0.32, 0.04, -116.35);
const PARROT_AT_OWNER = new THREE.Vector3(-0.62, 0.22, -115.92);
const PARROT_PERCH_DESK = new THREE.Vector3(0.75, -0.08, -116.32);

const OWNER_START = new THREE.Vector3(-0.95, -0.74, -116.2);
const OWNER_FRONT = new THREE.Vector3(0.0, -0.74, -114.25);

const DESK_LANDING_SPOTS = [
  { pos: new THREE.Vector3(0.05, -0.12, -116.38), rotY: 0.22 },
  { pos: new THREE.Vector3(0.22, -0.12, -116.26), rotY: -0.16 },
  { pos: new THREE.Vector3(0.4, -0.12, -116.45), rotY: 0.34 },
  { pos: new THREE.Vector3(0.56, -0.12, -116.3), rotY: -0.08 }, // #4 = Special Emerald & Gold Card
];

function easeOutCubic(p) {
  const c = THREE.MathUtils.clamp(p, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(p) {
  const c = THREE.MathUtils.clamp(p, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Lightweight 256x192 CanvasTexture for the ivory-cream envelope
 * with warm golden double border and delicate botanical corners.
 */
function createStorybookEnvelopeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 192);
    grad.addColorStop(0, '#FFFDF7');
    grad.addColorStop(1, '#F6EAD5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 192);

    ctx.strokeStyle = '#C9A45C';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 236, 172);
    ctx.strokeStyle = 'rgba(201, 164, 92, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, 16, 224, 160);

    // Subtle botanical corner flourishes
    ctx.fillStyle = '#2B5B3F';
    [
      [24, 24],
      [232, 24],
      [24, 168],
      [232, 168],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Lightweight 256x320 CanvasTexture for the unfolded warm ivory storybook letter.
 */
function createStorybookLetterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 320);
    grad.addColorStop(0, '#FFFDF8');
    grad.addColorStop(1, '#F9EEDB');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 320);

    ctx.strokeStyle = '#C9A45C';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 232, 296);
    ctx.strokeStyle = 'rgba(24, 68, 44, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(18, 18, 220, 284);

    // Delicate forest-green header & handwritten-style lines
    ctx.fillStyle = '#18442C';
    ctx.font = 'italic bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('For Akshi', 128, 52);

    ctx.strokeStyle = 'rgba(24, 68, 44, 0.35)';
    ctx.lineWidth = 2;
    for (let y = 84; y <= 240; y += 22) {
      ctx.beginPath();
      ctx.moveTo(36, y);
      ctx.lineTo(y === 240 ? 176 : 220, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#18442C';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Your Forever Friend ❤️', 216, 282);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Complete completion-driven Final Letter 3D storytelling sequence:
 * 1. Parrot sits inside closed Bird Cage holding 4 letters.
 * 2. Cage door opens slowly -> Parrot flies out to the wooden writing table.
 * 3. Parrot drops all 4 letters one by one onto the table.
 * 4. Parrot looks at them, selects ONLY the special emerald & gold card, and picks it up.
 * 5. Parrot flies to the 3D human owner and hands over the special card.
 * 6. Owner turns toward camera, walks forward smoothly, opens the card & unfolds the letter.
 */
export const FinaleDeliveryDirector = memo(function FinaleDeliveryDirector({
  isPhaseActive = false,
  finaleStage = 'closed',
  onDeliveryComplete,
  onFoldAndPlaceComplete,
}) {
  const prefersReducedMotion = useReducedMotion();

  const cageDoorRef = useRef(null);
  const parrotRef = useRef(null);
  const leftWingRef = useRef(null);
  const rightWingRef = useRef(null);

  const letterRefs = useRef([]);
  const specialFlapRef = useRef(null);
  const sealLeftRef = useRef(null);
  const sealRightRef = useRef(null);
  const foldedLetterRootRef = useRef(null);
  const topPanelRef = useRef(null);
  const bottomPanelRef = useRef(null);
  const letterGlowRef = useRef(null);

  const { envelopeTex, letterTex, topTex, midTex, botTex } = useMemo(() => {
    const env = createStorybookEnvelopeTexture();
    const baseLetter = createStorybookLetterTexture();
    const top = baseLetter.clone();
    top.repeat.set(1, 1 / 3);
    top.offset.set(0, 2 / 3);
    top.needsUpdate = true;
    const mid = baseLetter.clone();
    mid.repeat.set(1, 1 / 3);
    mid.offset.set(0, 1 / 3);
    mid.needsUpdate = true;
    const bot = baseLetter.clone();
    bot.repeat.set(1, 1 / 3);
    bot.offset.set(0, 0);
    bot.needsUpdate = true;
    return { envelopeTex: env, letterTex: baseLetter, topTex: top, midTex: mid, botTex: bot };
  }, []);

  useEffect(() => {
    return () => {
      envelopeTex.dispose();
      letterTex.dispose();
      topTex.dispose();
      midTex.dispose();
      botTex.dispose();
    };
  }, [envelopeTex, letterTex, topTex, midTex, botTex]);

  const ownerRef = useRef(null);
  const ownerHeadRef = useRef(null);
  const ownerLidLRef = useRef(null);
  const ownerLidRRef = useRef(null);
  const ownerArmLRef = useRef(null);
  const ownerArmRRef = useRef(null);
  const ownerLegLRef = useRef(null);
  const ownerLegRRef = useRef(null);

  // Explicit state machine driven by animation completion
  const seqStageRef = useRef('IDLE');
  const stageTimeRef = useRef(0);
  const completedRef = useRef(false);

  useEffect(() => {
    if (finaleStage === 'closed') {
      seqStageRef.current = 'IDLE';
      stageTimeRef.current = 0;
      completedRef.current = false;
    } else if (finaleStage === 'opening') {
      seqStageRef.current = 'DOOR_OPENING';
      stageTimeRef.current = 0;
      completedRef.current = false;
    } else if (finaleStage === 'folding_to_bench') {
      seqStageRef.current = 'FOLD_BACK';
      stageTimeRef.current = 0;
      completedRef.current = false;
    }
  }, [finaleStage]);

  useFrame(({ clock }, delta) => {
    if (!isPhaseActive || !parrotRef.current || !ownerRef.current) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    // Idle blinking for 3D owner character
    const blinkCycle = t % 4.3;
    const blinkScale = !prefersReducedMotion && blinkCycle > 4.15 ? 1.0 : 0.08;
    if (ownerLidLRef.current) ownerLidLRef.current.scale.y = blinkScale;
    if (ownerLidRRef.current) ownerLidRRef.current.scale.y = blinkScale;

    if (finaleStage === 'celebration') return;

    // Helper: set all 4 letters to parrot's beak
    const attachLetterToBeak = (idx, offset = idx) => {
      const m = letterRefs.current[idx];
      if (!m || !parrotRef.current) return;
      m.visible = true;
      m.position.set(
        parrotRef.current.position.x + Math.sin(parrotRef.current.rotation.y) * 0.17,
        parrotRef.current.position.y + 0.08 - offset * 0.015,
        parrotRef.current.position.z + Math.cos(parrotRef.current.rotation.y) * 0.17
      );
      m.rotation.set(0.18, parrotRef.current.rotation.y + (offset - 1.5) * 0.08, 0);
      m.scale.setScalar(1);
    };

    if (finaleStage === 'closed') {
      if (cageDoorRef.current) cageDoorRef.current.rotation.y = 0;
      parrotRef.current.position.copy(PARROT_IN_CAGE);
      parrotRef.current.position.y += prefersReducedMotion ? 0 : Math.sin(t * 2.2) * 0.015;
      parrotRef.current.rotation.set(0, -0.35, 0);

      for (let i = 0; i < 4; i += 1) attachLetterToBeak(i);
      if (specialFlapRef.current) specialFlapRef.current.rotation.x = 0;
      if (sealLeftRef.current) {
        sealLeftRef.current.position.set(0, 0.015, 0);
        sealLeftRef.current.rotation.set(0, 0, 0);
      }
      if (sealRightRef.current) {
        sealRightRef.current.position.set(0, 0.015, 0);
        sealRightRef.current.rotation.set(0, 0, 0);
      }
      if (foldedLetterRootRef.current) foldedLetterRootRef.current.visible = false;
      if (topPanelRef.current) topPanelRef.current.rotation.x = Math.PI - 0.06;
      if (bottomPanelRef.current) bottomPanelRef.current.rotation.x = -Math.PI + 0.06;
      if (letterGlowRef.current) letterGlowRef.current.intensity = 0;

      ownerRef.current.position.copy(OWNER_START);
      ownerRef.current.rotation.set(0, 0.28, 0);
      if (ownerLegLRef.current) ownerLegLRef.current.rotation.x = 0;
      if (ownerLegRRef.current) ownerLegRRef.current.rotation.x = 0;
      if (ownerArmLRef.current) ownerArmLRef.current.rotation.set(-0.1, 0, 0.12);
      if (ownerArmRRef.current) ownerArmRRef.current.rotation.set(-0.1, 0, -0.12);
      if (leftWingRef.current) leftWingRef.current.rotation.z = 0.2;
      if (rightWingRef.current) rightWingRef.current.rotation.z = -0.2;
      return;
    }

    if (finaleStage === 'opening') {
      if (prefersReducedMotion) {
        if (!completedRef.current) {
          completedRef.current = true;
          onDeliveryComplete?.();
        }
        return;
      }

      stageTimeRef.current += dt;
      const st = stageTimeRef.current;
      let isFlying = false;

      // STAGE 1: Cage door opens slowly (0.9s) while parrot waits inside
      if (seqStageRef.current === 'DOOR_OPENING') {
        const p = Math.min(1, st / 0.9);
        const e = easeInOutCubic(p);
        if (cageDoorRef.current) cageDoorRef.current.rotation.y = -1.95 * e;
        parrotRef.current.position.copy(PARROT_IN_CAGE);
        parrotRef.current.rotation.set(0, THREE.MathUtils.lerp(-0.35, -0.95, e), 0);
        for (let i = 0; i < 4; i += 1) attachLetterToBeak(i);
        if (p >= 1) {
          seqStageRef.current = 'FLY_TO_TABLE';
          stageTimeRef.current = 0;
        }
      }

      // STAGE 2: Parrot flies out of open cage toward writing table (1.2s)
      else if (seqStageRef.current === 'FLY_TO_TABLE') {
        isFlying = true;
        const p = Math.min(1, st / 1.2);
        const e = easeInOutCubic(p);
        if (cageDoorRef.current) cageDoorRef.current.rotation.y = -1.95;
        parrotRef.current.position.lerpVectors(PARROT_IN_CAGE, PARROT_ON_DESK, e);
        parrotRef.current.position.y += Math.sin(p * Math.PI) * 0.34;
        parrotRef.current.rotation.set(0, THREE.MathUtils.lerp(-0.95, -1.35, e), 0);
        for (let i = 0; i < 4; i += 1) attachLetterToBeak(i);
        if (p >= 1) {
          seqStageRef.current = 'DROP_LETTERS';
          stageTimeRef.current = 0;
        }
      }

      // STAGE 3: Parrot drops all 4 letters one by one onto the table (2.0s = 0.5s each)
      else if (seqStageRef.current === 'DROP_LETTERS') {
        const perLetter = 0.5;
        const totalDur = perLetter * 4;
        parrotRef.current.position.copy(PARROT_ON_DESK);
        parrotRef.current.rotation.set(0.15, -0.4 + Math.sin(st * 4) * 0.12, 0);

        for (let i = 0; i < 4; i += 1) {
          const dropStart = i * perLetter;
          const m = letterRefs.current[i];
          if (!m) continue;
          if (st < dropStart) {
            attachLetterToBeak(i);
          } else {
            const lp = Math.min(1, (st - dropStart) / 0.42);
            const le = easeOutCubic(lp);
            const spot = DESK_LANDING_SPOTS[i];
            m.visible = true;
            m.position.set(
              THREE.MathUtils.lerp(PARROT_ON_DESK.x, spot.pos.x, le),
              THREE.MathUtils.lerp(PARROT_ON_DESK.y + 0.06, spot.pos.y, le * le),
              THREE.MathUtils.lerp(PARROT_ON_DESK.z + 0.1, spot.pos.z, le)
            );
            m.rotation.set(
              THREE.MathUtils.lerp(0.35, 0, le),
              THREE.MathUtils.lerp(-0.5, spot.rotY, le),
              Math.sin(lp * Math.PI) * 0.28
            );
          }
        }
        if (st >= totalDur) {
          seqStageRef.current = 'SELECT_CARD';
          stageTimeRef.current = 0;
        }
      }

      // STAGE 4: Parrot looks at dropped letters & picks ONLY special card #4 (1.25s)
      else if (seqStageRef.current === 'SELECT_CARD') {
        const p = Math.min(1, st / 1.25);
        // First 0.55s: parrot scans letters left->right; next 0.7s: leans & picks #4
        if (p < 0.45) {
          const scan = p / 0.45;
          parrotRef.current.position.copy(PARROT_ON_DESK);
          parrotRef.current.rotation.set(0.35, THREE.MathUtils.lerp(-0.6, 0.35, scan), 0);
        } else {
          const pick = easeInOutCubic((p - 0.45) / 0.55);
          parrotRef.current.position.set(
            THREE.MathUtils.lerp(PARROT_ON_DESK.x, DESK_LANDING_SPOTS[3].pos.x - 0.08, pick),
            THREE.MathUtils.lerp(PARROT_ON_DESK.y, DESK_LANDING_SPOTS[3].pos.y + 0.1, pick),
            THREE.MathUtils.lerp(PARROT_ON_DESK.z, DESK_LANDING_SPOTS[3].pos.z, pick)
          );
          parrotRef.current.rotation.set(0.38 * (1 - pick * 0.5), 0.2, 0);
          if (pick > 0.45) {
            attachLetterToBeak(3, 1.5);
          }
        }
        if (p >= 1) {
          seqStageRef.current = 'DELIVER_TO_OWNER';
          stageTimeRef.current = 0;
        }
      }

      // STAGE 5: Parrot flies to owner & hands over special card #4 (1.5s)
      else if (seqStageRef.current === 'DELIVER_TO_OWNER') {
        isFlying = true;
        const p = Math.min(1, st / 1.5);
        const e = easeInOutCubic(p);
        parrotRef.current.position.lerpVectors(PARROT_ON_DESK, PARROT_AT_OWNER, e);
        parrotRef.current.position.y += Math.sin(p * Math.PI) * 0.28;
        parrotRef.current.rotation.set(0, THREE.MathUtils.lerp(0.2, -1.35, e), 0);

        // Owner reaches out hands to receive card
        const reach = easeInOutCubic(Math.min(1, p * 1.3));
        if (ownerArmLRef.current) ownerArmLRef.current.rotation.set(-0.85 * reach, 0, 0.08);
        if (ownerArmRRef.current) ownerArmRRef.current.rotation.set(-0.85 * reach, 0, -0.08);

        if (p < 0.8) {
          attachLetterToBeak(3, 1.5);
        } else {
          // Smoothly transfer from beak into owner's hands (no teleport)
          const hp = (p - 0.8) / 0.2;
          const m = letterRefs.current[3];
          if (m) {
            m.position.set(
              THREE.MathUtils.lerp(parrotRef.current.position.x - 0.12, OWNER_START.x + 0.12, hp),
              THREE.MathUtils.lerp(parrotRef.current.position.y + 0.06, OWNER_START.y + 0.92, hp),
              THREE.MathUtils.lerp(parrotRef.current.position.z, OWNER_START.z + 0.32, hp)
            );
            m.rotation.set(0.3, OWNER_START.z * 0, 0);
          }
        }

        if (p >= 1) {
          seqStageRef.current = 'OWNER_WALK';
          stageTimeRef.current = 0;
        }
      }

      // STAGE 6: Owner turns & walks forward toward camera holding the card (1.8s)
      else if (seqStageRef.current === 'OWNER_WALK') {
        const p = Math.min(1, st / 1.8);
        const e = easeInOutCubic(p);

        // Parrot perches back gently on the table edge
        parrotRef.current.position.lerpVectors(PARROT_AT_OWNER, PARROT_PERCH_DESK, Math.min(1, p * 1.4));
        parrotRef.current.rotation.set(0, -0.45, 0);

        // Owner walks smoothly forward toward viewer
        ownerRef.current.position.lerpVectors(OWNER_START, OWNER_FRONT, e);
        ownerRef.current.rotation.y = THREE.MathUtils.lerp(0.28, 0, e);

        // Natural grounded walking leg & arm swing
        const walkStride = Math.sin(st * 11) * 0.42 * (1 - Math.max(0, (p - 0.82) / 0.18));
        if (ownerLegLRef.current) ownerLegLRef.current.rotation.x = walkStride;
        if (ownerLegRRef.current) ownerLegRRef.current.rotation.x = -walkStride;
        if (ownerArmLRef.current) ownerArmLRef.current.rotation.set(-0.95, 0, 0.08);
        if (ownerArmRRef.current) ownerArmRRef.current.rotation.set(-0.95, 0, -0.08);

        // Special card stays held in owner's hands during walk
        const m = letterRefs.current[3];
        if (m) {
          m.position.set(
            ownerRef.current.position.x,
            ownerRef.current.position.y + 0.94,
            ownerRef.current.position.z + 0.34
          );
          m.rotation.set(0.35, 0, 0);
        }

        if (p >= 1) {
          seqStageRef.current = 'ENV_CLOSEUP_SEAL';
          stageTimeRef.current = 0;
        }
      }

      // STAGE 7A (1.0s): Close-up of envelope + forest-green wax seal cracks & separates
      else if (seqStageRef.current === 'ENV_CLOSEUP_SEAL') {
        const p = Math.min(1, st / 1.0);
        const e = easeInOutCubic(p);

        if (ownerLegLRef.current) ownerLegLRef.current.rotation.x = 0;
        if (ownerLegRRef.current) ownerLegRRef.current.rotation.x = 0;
        ownerRef.current.position.copy(OWNER_FRONT);
        if (ownerArmLRef.current) ownerArmLRef.current.rotation.set(THREE.MathUtils.lerp(-0.95, -1.08, e), 0, 0.08);
        if (ownerArmRRef.current) ownerArmRRef.current.rotation.set(THREE.MathUtils.lerp(-0.95, -1.08, e), 0, -0.08);

        const m = letterRefs.current[3];
        if (m) {
          m.visible = true;
          m.position.set(
            0,
            THREE.MathUtils.lerp(OWNER_FRONT.y + 0.94, 0.28, e),
            THREE.MathUtils.lerp(OWNER_FRONT.z + 0.34, -113.45, e)
          );
          m.rotation.set(THREE.MathUtils.lerp(0.35, 1.48, e), 0, 0);
        }
        if (specialFlapRef.current) specialFlapRef.current.rotation.x = 0;

        // Wax seal cracks cleanly after brief presentation pause
        const sealP = Math.max(0, (p - 0.35) / 0.65);
        const sealE = easeOutCubic(sealP);
        if (sealLeftRef.current) {
          sealLeftRef.current.position.set(-0.016 * sealE, 0.015 + 0.01 * sealE, 0);
          sealLeftRef.current.rotation.z = 0.48 * sealE;
        }
        if (sealRightRef.current) {
          sealRightRef.current.position.set(0.016 * sealE, 0.015 + 0.01 * sealE, 0);
          sealRightRef.current.rotation.z = -0.48 * sealE;
        }
        if (foldedLetterRootRef.current) foldedLetterRootRef.current.visible = false;

        if (p >= 1) {
          seqStageRef.current = 'ENV_FLAP_OPEN';
          stageTimeRef.current = 0;
        }
      }

      // STAGE 7B (1.0s): Envelope back flap rotates open around its physical hinge
      else if (seqStageRef.current === 'ENV_FLAP_OPEN') {
        const p = Math.min(1, st / 1.0);
        const e = easeInOutCubic(p);

        const m = letterRefs.current[3];
        if (m) {
          m.visible = true;
          m.position.set(0, 0.28, -113.45);
          m.rotation.set(1.48, 0, 0);
        }
        if (specialFlapRef.current) {
          specialFlapRef.current.rotation.x = -2.35 * e;
        }

        if (p >= 1) {
          seqStageRef.current = 'PULL_LETTER_OUT';
          stageTimeRef.current = 0;
        }
      }

      // STAGE 7C (1.5s): Left hand holds envelope steady, right hand pulls folded letter out
      else if (seqStageRef.current === 'PULL_LETTER_OUT') {
        const p = Math.min(1, st / 1.5);
        const pullE = easeInOutCubic(Math.min(1, p / 0.78));
        const settleE = easeInOutCubic(Math.max(0, (p - 0.75) / 0.25));

        if (ownerArmLRef.current) ownerArmLRef.current.rotation.set(-1.05, 0, 0.14);
        if (ownerArmRRef.current) {
          ownerArmRRef.current.rotation.set(
            THREE.MathUtils.lerp(-1.05, -1.28, pullE) + settleE * 0.22,
            0,
            -0.12
          );
        }

        const m = letterRefs.current[3];
        if (m) {
          m.visible = p < 0.96;
          m.position.set(
            THREE.MathUtils.lerp(0, -0.05, pullE),
            0.28 - settleE * 0.22,
            -113.45
          );
          m.rotation.set(1.48, 0, 0.06 * pullE);
        }

        if (foldedLetterRootRef.current) {
          foldedLetterRootRef.current.visible = true;
          foldedLetterRootRef.current.position.set(
            THREE.MathUtils.lerp(0, -0.05 * (1 - settleE), pullE),
            THREE.MathUtils.lerp(0.27, 0.45, pullE) - settleE * 0.1,
            THREE.MathUtils.lerp(-113.455, -113.4, pullE)
          );
          foldedLetterRootRef.current.rotation.set(0, 0, 0);
        }
        if (topPanelRef.current) topPanelRef.current.rotation.x = Math.PI - 0.06;
        if (bottomPanelRef.current) bottomPanelRef.current.rotation.x = -Math.PI + 0.06;

        if (p >= 1) {
          seqStageRef.current = 'UNFOLD_FIRST';
          stageTimeRef.current = 0;
        }
      }

      // STAGE 7D (1.0s): First fold opens slowly around top crease
      else if (seqStageRef.current === 'UNFOLD_FIRST') {
        const p = Math.min(1, st / 1.0);
        const e = easeInOutCubic(p);

        const m = letterRefs.current[3];
        if (m) m.visible = false;

        if (ownerArmLRef.current) ownerArmLRef.current.rotation.set(-1.02, 0, 0.16);
        if (ownerArmRRef.current) ownerArmRRef.current.rotation.set(-1.02, 0, -0.16);

        if (foldedLetterRootRef.current) {
          foldedLetterRootRef.current.visible = true;
          foldedLetterRootRef.current.position.set(0, 0.35, -113.4);
          foldedLetterRootRef.current.rotation.set(-0.08 * Math.sin(p * Math.PI), 0, 0);
        }
        if (topPanelRef.current) {
          topPanelRef.current.rotation.x = THREE.MathUtils.lerp(Math.PI - 0.06, 0, e);
        }
        if (bottomPanelRef.current) {
          bottomPanelRef.current.rotation.x = -Math.PI + 0.06;
        }

        if (p >= 1) {
          seqStageRef.current = 'UNFOLD_SECOND';
          stageTimeRef.current = 0;
        }
      }

      // STAGE 7E (1.0s): Second fold opens slowly around bottom crease
      else if (seqStageRef.current === 'UNFOLD_SECOND') {
        const p = Math.min(1, st / 1.0);
        const e = easeInOutCubic(p);

        if (foldedLetterRootRef.current) {
          foldedLetterRootRef.current.visible = true;
          foldedLetterRootRef.current.position.set(0, 0.35 + e * 0.04, -113.4);
          foldedLetterRootRef.current.rotation.set(0.06 * Math.sin(p * Math.PI), 0, 0);
        }
        if (topPanelRef.current) topPanelRef.current.rotation.x = 0;
        if (bottomPanelRef.current) {
          bottomPanelRef.current.rotation.x = THREE.MathUtils.lerp(-Math.PI + 0.06, 0, e);
        }
        if (letterGlowRef.current) {
          letterGlowRef.current.intensity = e * 0.85;
        }

        if (p >= 1) {
          seqStageRef.current = 'FINAL_PRESENT';
          stageTimeRef.current = 0;
        }
      }

      // STAGE 7F (1.0s): Owner holds unfolded letter with both hands & moves it closer to camera
      else if (seqStageRef.current === 'FINAL_PRESENT') {
        const p = Math.min(1, st / 1.0);
        const e = easeOutCubic(p);

        if (foldedLetterRootRef.current) {
          foldedLetterRootRef.current.visible = true;
          foldedLetterRootRef.current.position.set(
            0,
            THREE.MathUtils.lerp(0.39, 0.45, e),
            THREE.MathUtils.lerp(-113.4, -112.55, e)
          );
          foldedLetterRootRef.current.rotation.set(0, 0, 0);
        }
        if (letterGlowRef.current) {
          letterGlowRef.current.intensity = THREE.MathUtils.lerp(0.85, 1.45, e);
        }

        if (p >= 1 && !completedRef.current) {
          completedRef.current = true;
          onDeliveryComplete?.();
        }
      }

      // Wing flap
      const flapSpeed = isFlying ? 17 : 5.5;
      const flapAmp = isFlying ? 0.68 : 0.15;
      if (leftWingRef.current) leftWingRef.current.rotation.z = 0.22 + Math.sin(t * flapSpeed) * flapAmp;
      if (rightWingRef.current) rightWingRef.current.rotation.z = -0.22 - Math.sin(t * flapSpeed) * flapAmp;
    } else if (finaleStage === 'folding_to_bench') {
      if (prefersReducedMotion) {
        if (!completedRef.current) {
          completedRef.current = true;
          onFoldAndPlaceComplete?.();
        }
        return;
      }

      stageTimeRef.current += dt;
      const st = stageTimeRef.current;

      // Sub-stage 1 (1.1s): Owner gently folds the letter back
      if (seqStageRef.current === 'FOLD_BACK') {
        const p = Math.min(1, st / 1.1);
        const e = easeInOutCubic(p);

        if (foldedLetterRootRef.current) {
          foldedLetterRootRef.current.visible = true;
          foldedLetterRootRef.current.position.set(
            0,
            THREE.MathUtils.lerp(0.45, OWNER_FRONT.y + 0.94, e),
            THREE.MathUtils.lerp(-112.55, OWNER_FRONT.z + 0.34, e)
          );
          foldedLetterRootRef.current.rotation.set(0, 0, 0);
        }
        if (bottomPanelRef.current) {
          bottomPanelRef.current.rotation.x = THREE.MathUtils.lerp(0, -Math.PI + 0.06, Math.min(1, p * 1.4));
        }
        if (topPanelRef.current) {
          const tp = Math.max(0, (p - 0.25) / 0.75);
          topPanelRef.current.rotation.x = THREE.MathUtils.lerp(0, Math.PI - 0.06, easeInOutCubic(tp));
        }
        if (letterGlowRef.current) {
          letterGlowRef.current.intensity = THREE.MathUtils.lerp(1.45, 0, e);
        }

        if (p >= 1) {
          seqStageRef.current = 'PLACE_ON_DESK';
          stageTimeRef.current = 0;
        }
      }

      // Sub-stage 2 (1.5s): Owner walks to desk, places letter on wooden desk, camera pulls back
      else if (seqStageRef.current === 'PLACE_ON_DESK') {
        const p = Math.min(1, st / 1.5);
        const e = easeInOutCubic(p);
        const deskSide = new THREE.Vector3(-0.22, -0.74, -116.15);

        ownerRef.current.position.lerpVectors(OWNER_FRONT, deskSide, Math.min(1, p / 0.72));
        ownerRef.current.rotation.y = THREE.MathUtils.lerp(0, 2.35, Math.min(1, p / 0.72));

        const walkStride = Math.sin(st * 10) * 0.38 * (p < 0.7 ? 1 : 0);
        if (ownerLegLRef.current) ownerLegLRef.current.rotation.x = walkStride;
        if (ownerLegRRef.current) ownerLegRRef.current.rotation.x = -walkStride;

        if (foldedLetterRootRef.current) {
          if (p < 0.72) {
            foldedLetterRootRef.current.position.set(
              ownerRef.current.position.x + Math.sin(ownerRef.current.rotation.y) * 0.3,
              ownerRef.current.position.y + 0.94,
              ownerRef.current.position.z + Math.cos(ownerRef.current.rotation.y) * 0.3
            );
            foldedLetterRootRef.current.rotation.set(0.35, ownerRef.current.rotation.y, 0);
          } else {
            const dp = easeOutCubic((p - 0.72) / 0.28);
            foldedLetterRootRef.current.position.set(
              THREE.MathUtils.lerp(deskSide.x + 0.2, 0.22, dp),
              THREE.MathUtils.lerp(deskSide.y + 0.94, -0.11, dp),
              THREE.MathUtils.lerp(deskSide.z - 0.15, -116.34, dp)
            );
            foldedLetterRootRef.current.rotation.set(THREE.MathUtils.lerp(0.35, -Math.PI / 2, dp), 0, 0);
          }
        }

        if (p >= 1 && !completedRef.current) {
          completedRef.current = true;
          onFoldAndPlaceComplete?.();
        }
      }
    }
  });

  if (finaleStage === 'celebration') return null;

  return (
    <group>
      {/* 1. BIRD CAGE ON WOODEN STAND (Parrot starts inside) */}
      <group position={CAGE_POS}>
        {/* Stand Base & Pole */}
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.24, 0.28, 0.06, 16]} />
          <meshStandardMaterial color="#6C412A" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.032, 0.04, 0.46, 10]} />
          <meshStandardMaterial color="#6C412A" roughness={0.75} />
        </mesh>
        {/* Cage Floor */}
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.035, 18]} />
          <meshStandardMaterial color="#D6B779" metalness={0.65} roughness={0.3} />
        </mesh>
        {/* Cage Top Ring & Dome */}
        <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.27, 0.014, 8, 24]} />
          <meshStandardMaterial color="#D6B779" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.92, 0]}>
          <sphereGeometry args={[0.27, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#D6B779" metalness={0.65} roughness={0.3} wireframe />
        </mesh>
        {/* Cage Vertical Bars (leaving front door opening clear) */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((idx) => {
          const angle = (idx / 10) * Math.PI * 2;
          // Leave front sector open for the hinged door
          if (Math.sin(angle) > 0.72 && Math.abs(Math.cos(angle)) < 0.65) return null;
          return (
            <mesh key={idx} position={[Math.cos(angle) * 0.26, 0.71, Math.sin(angle) * 0.26]}>
              <cylinderGeometry args={[0.007, 0.007, 0.42, 6]} />
              <meshStandardMaterial color="#D6B779" metalness={0.72} roughness={0.28} />
            </mesh>
          );
        })}
        {/* Hinged Front Cage Door */}
        <group ref={cageDoorRef} position={[-0.17, 0.71, 0.2]}>
          <RoundedBox args={[0.32, 0.36, 0.016]} radius={0.005} position={[0.16, 0, 0]}>
            <meshStandardMaterial color="#E7CC91" metalness={0.7} roughness={0.28} wireframe />
          </RoundedBox>
        </group>
      </group>

      {/* 2. WOODEN WRITING TABLE */}
      <group position={[0.32, -0.74, -116.36]}>
        <RoundedBox args={[1.05, 0.06, 0.62]} radius={0.02} position={[0, 0.58, 0]}>
          <meshStandardMaterial color="#8F5C38" roughness={0.68} />
        </RoundedBox>
        {[
          [-0.45, 0.29, -0.24],
          [0.45, 0.29, -0.24],
          [-0.45, 0.29, 0.24],
          [0.45, 0.29, 0.24],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <cylinderGeometry args={[0.028, 0.024, 0.58, 8]} />
            <meshStandardMaterial color="#6C412A" roughness={0.75} />
          </mesh>
        ))}
      </group>

      {/* 3. FOUR INDIVIDUAL LETTERS (3 cream + 1 storybook ivory-gold special envelope) */}
      {[0, 1, 2, 3].map((idx) => (
        <group
          key={idx}
          ref={(el) => {
            letterRefs.current[idx] = el;
          }}
        >
          {idx === 3 ? (
            <>
              <RoundedBox args={[0.25, 0.022, 0.165]} radius={0.004}>
                <meshStandardMaterial map={envelopeTex} roughness={0.58} />
              </RoundedBox>
              {/* Gold Trim Edge */}
              <mesh position={[0, 0.012, 0]}>
                <boxGeometry args={[0.244, 0.002, 0.16]} />
                <meshStandardMaterial color="#D6B779" metalness={0.55} roughness={0.35} />
              </mesh>
              {/* Hinged Ivory Envelope Flap */}
              <group ref={specialFlapRef} position={[0, 0.013, -0.08]}>
                <mesh position={[0, 0, 0.046]}>
                  <boxGeometry args={[0.23, 0.006, 0.092]} />
                  <meshStandardMaterial color="#FAF0DC" roughness={0.55} />
                </mesh>
              </group>
              {/* Deep Forest-Green Wax Seal with Golden Emblem (cracks open) */}
              <group ref={sealLeftRef} position={[0, 0.015, 0]}>
                <mesh position={[-0.006, 0, 0]}>
                  <cylinderGeometry args={[0.024, 0.024, 0.009, 12, 1, false, Math.PI / 2, Math.PI]} />
                  <meshStandardMaterial color="#18442C" roughness={0.4} />
                </mesh>
              </group>
              <group ref={sealRightRef} position={[0, 0.015, 0]}>
                <mesh position={[0.006, 0, 0]}>
                  <cylinderGeometry args={[0.024, 0.024, 0.009, 12, 1, false, -Math.PI / 2, Math.PI]} />
                  <meshStandardMaterial color="#18442C" roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.006, 0]}>
                  <octahedronGeometry args={[0.009, 0]} />
                  <meshStandardMaterial color="#E7CC91" metalness={0.78} roughness={0.25} />
                </mesh>
              </group>
            </>
          ) : (
            <RoundedBox args={[0.19, 0.016, 0.13]} radius={0.004}>
              <meshStandardMaterial color="#F5EBD6" roughness={0.68} />
            </RoundedBox>
          )}
        </group>
      ))}

      {/* 4. REALISTIC 3-PANEL HINGED FOLDING STORYBOOK LETTER */}
      <group ref={foldedLetterRootRef} visible={false}>
        {/* Center Panel (Front = midTex, Back = cream) */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.21, 0.135, 0.004]} />
          <meshStandardMaterial color="#FAF0DC" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0, 0.0025]}>
          <planeGeometry args={[0.21, 0.135]} />
          <meshStandardMaterial map={midTex} roughness={0.68} />
        </mesh>

        {/* Top Folded Panel (hinged at top crease y = +0.0675) */}
        <group ref={topPanelRef} position={[0, 0.0675, 0.003]}>
          <mesh position={[0, 0.0675, 0]}>
            <boxGeometry args={[0.21, 0.135, 0.004]} />
            <meshStandardMaterial color="#FAF0DC" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.0675, 0.0025]}>
            <planeGeometry args={[0.21, 0.135]} />
            <meshStandardMaterial map={topTex} roughness={0.68} />
          </mesh>
        </group>

        {/* Bottom Folded Panel (hinged at bottom crease y = -0.0675) */}
        <group ref={bottomPanelRef} position={[0, -0.0675, -0.003]}>
          <mesh position={[0, -0.0675, 0]}>
            <boxGeometry args={[0.21, 0.135, 0.004]} />
            <meshStandardMaterial color="#FAF0DC" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.0675, 0.0025]}>
            <planeGeometry args={[0.21, 0.135]} />
            <meshStandardMaterial map={botTex} roughness={0.68} />
          </mesh>
        </group>

        <pointLight
          ref={letterGlowRef}
          position={[0, 0, -0.35]}
          color="#F4DFA9"
          intensity={0}
          distance={3.5}
          decay={2}
        />
      </group>

      {/* 5. 3D PARROT */}
      <group ref={parrotRef} position={PARROT_IN_CAGE}>
        <mesh rotation={[0.35, 0, 0]}>
          <capsuleGeometry args={[0.072, 0.14, 4, 10]} />
          <meshStandardMaterial color="#3B9B64" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.13, 0.05]}>
          <sphereGeometry args={[0.06, 12, 10]} />
          <meshStandardMaterial color="#46B072" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.125, 0.122]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.023, 0.06, 8]} />
          <meshStandardMaterial color="#E7A93B" roughness={0.4} />
        </mesh>
        {[-0.035, 0.035].map((ex) => (
          <mesh key={ex} position={[ex, 0.145, 0.082]}>
            <sphereGeometry args={[0.01, 6, 6]} />
            <meshBasicMaterial color="#181210" />
          </mesh>
        ))}
        <mesh position={[0, -0.14, -0.12]} rotation={[-0.75, 0, 0]}>
          <coneGeometry args={[0.034, 0.21, 6]} />
          <meshStandardMaterial color="#D65A68" roughness={0.55} />
        </mesh>
        <group ref={leftWingRef} position={[-0.068, 0.04, 0]}>
          <mesh position={[-0.085, 0, -0.02]} rotation={[0.2, 0, 0.2]} scale={[1.8, 0.22, 0.9]}>
            <sphereGeometry args={[0.062, 8, 8]} />
            <meshStandardMaterial color="#2D7E52" roughness={0.55} />
          </mesh>
        </group>
        <group ref={rightWingRef} position={[0.068, 0.04, 0]}>
          <mesh position={[0.085, 0, -0.02]} rotation={[0.2, 0, -0.2]} scale={[1.8, 0.22, 0.9]}>
            <sphereGeometry args={[0.062, 8, 8]} />
            <meshStandardMaterial color="#2D7E52" roughness={0.55} />
          </mesh>
        </group>
      </group>

      {/* 6. LIGHTWEIGHT 3D HUMAN LETTER OWNER (No photo textures) */}
      <group ref={ownerRef} position={OWNER_START}>
        {/* Articulated Legs */}
        <group ref={ownerLegLRef} position={[-0.095, 0.66, 0]}>
          <mesh position={[0, -0.3, 0]}>
            <capsuleGeometry args={[0.068, 0.5, 4, 10]} />
            <meshStandardMaterial color="#262C3A" roughness={0.78} />
          </mesh>
          <RoundedBox args={[0.11, 0.07, 0.19]} radius={0.02} position={[0, -0.61, 0.03]}>
            <meshStandardMaterial color="#3B2E2A" roughness={0.7} />
          </RoundedBox>
        </group>
        <group ref={ownerLegRRef} position={[0.095, 0.66, 0]}>
          <mesh position={[0, -0.3, 0]}>
            <capsuleGeometry args={[0.068, 0.5, 4, 10]} />
            <meshStandardMaterial color="#262C3A" roughness={0.78} />
          </mesh>
          <RoundedBox args={[0.11, 0.07, 0.19]} radius={0.02} position={[0, -0.61, 0.03]}>
            <meshStandardMaterial color="#3B2E2A" roughness={0.7} />
          </RoundedBox>
        </group>

        {/* Torso — Warm Blue Casual Shirt */}
        <RoundedBox args={[0.36, 0.48, 0.2]} radius={0.07} position={[0, 0.94, 0]}>
          <meshStandardMaterial color="#246A94" roughness={0.72} />
        </RoundedBox>
        {/* Collar */}
        {[-0.06, 0.06].map((cx, idx) => (
          <mesh
            key={idx}
            position={[cx, 1.18, 0.06]}
            rotation={[0.25, idx === 0 ? 0.3 : -0.3, idx === 0 ? 0.35 : -0.35]}
          >
            <boxGeometry args={[0.08, 0.06, 0.022]} />
            <meshStandardMaterial color="#2C7AA8" roughness={0.7} />
          </mesh>
        ))}

        {/* Neck */}
        <mesh position={[0, 1.24, 0]}>
          <cylinderGeometry args={[0.056, 0.065, 0.12, 10]} />
          <meshStandardMaterial color="#D9A782" roughness={0.68} />
        </mesh>

        {/* Arms & Hands */}
        <group ref={ownerArmLRef} position={[-0.23, 1.13, 0]}>
          <mesh position={[0, -0.14, 0]}>
            <capsuleGeometry args={[0.054, 0.24, 4, 8]} />
            <meshStandardMaterial color="#246A94" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.34, 0.04]} rotation={[-0.3, 0, 0]}>
            <capsuleGeometry args={[0.042, 0.2, 4, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
          <mesh position={[0, -0.45, 0.08]}>
            <sphereGeometry args={[0.044, 8, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
        </group>
        <group ref={ownerArmRRef} position={[0.23, 1.13, 0]}>
          <mesh position={[0, -0.14, 0]}>
            <capsuleGeometry args={[0.054, 0.24, 4, 8]} />
            <meshStandardMaterial color="#246A94" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.34, 0.04]} rotation={[-0.3, 0, 0]}>
            <capsuleGeometry args={[0.042, 0.2, 4, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
          <mesh position={[0, -0.45, 0.08]}>
            <sphereGeometry args={[0.044, 8, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
        </group>

        {/* Sculpted 3D Head, Hair, Eyes & Smile */}
        <group ref={ownerHeadRef} position={[0, 1.44, 0.01]}>
          <mesh>
            <sphereGeometry args={[0.155, 16, 14]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
          {/* Hair Cap */}
          <mesh position={[0, 0.045, -0.015]} scale={[1.04, 0.96, 1.04]}>
            <sphereGeometry args={[0.158, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#241D1A" roughness={0.82} />
          </mesh>
          {/* Eyes & Blinking Lids */}
          {[-0.052, 0.052].map((ex, idx) => (
            <group key={idx} position={[ex, 0.015, 0.138]}>
              <mesh>
                <sphereGeometry args={[0.018, 8, 8]} />
                <meshBasicMaterial color="#1E1816" />
              </mesh>
              <mesh
                ref={idx === 0 ? ownerLidLRef : ownerLidRRef}
                position={[0, 0.002, 0.005]}
                scale={[1, 0.08, 1]}
              >
                <sphereGeometry args={[0.019, 8, 8]} />
                <meshStandardMaterial color="#D9A782" roughness={0.68} />
              </mesh>
            </group>
          ))}
          {/* Gentle Warm Smile */}
          <mesh position={[0, -0.048, 0.142]} rotation={[0.1, 0, Math.PI]}>
            <torusGeometry args={[0.028, 0.005, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#7A463B" roughness={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  );
});
