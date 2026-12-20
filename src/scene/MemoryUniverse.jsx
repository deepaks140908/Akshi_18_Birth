import { PHASES } from '../config/phases';
import { MEMORIES } from '../data/memories';
import { useExperience } from '../context/ExperienceContext';
import MemoryGarden from './MemoryGarden';
import MemoryFrame from './MemoryFrame';
import MemoryRabbit3D from './MemoryRabbit3D';
import GalaDecor from './shared/GalaDecor';

const HELD_STATES = new Set([
  'PICKING_UP_PHOTO',
  'WALKING_TO_VIEWER',
  'PRESENTING_PHOTO',
  'FULLSCREEN_VIEW',
  'RETURNING_PHOTO',
]);

/**
 * Phase 2 3D Scene: "OUR LITTLE MEMORIES"
 * Combines the meadow memory garden, glass MemoryFrames, and the cute
 * 3D Memory Rabbit driven by the explicit 9-state presentation machine.
 */
export default function MemoryUniverse() {
  const {
    currentPhase,
    selectedMemoryIndex,
    rabbitState,
    setRabbitState,
    rabbitTargetIndex,
    requestMemory,
    openViewerFromRabbit,
    finishRabbitReturnToIdle,
  } = useExperience();

  const isActive = currentPhase === PHASES.MEMORIES;
  const hasSelection = isActive && selectedMemoryIndex !== null;
  const isRabbitFetching =
    isActive && rabbitState !== 'IDLE' && rabbitState !== 'FULLSCREEN_VIEW';

  return (
    <group>
      <GalaDecor position={[0, 0, -12.0]} scale={1.15} variant="gallery" />
      <MemoryGarden dimmed={hasSelection} />

      <MemoryRabbit3D
        isActive={isActive}
        rabbitState={rabbitState}
        targetMemoryIndex={rabbitTargetIndex}
        onStateChange={setRabbitState}
        onPresentComplete={openViewerFromRabbit}
        onReturnComplete={finishRabbitReturnToIdle}
      />

      {MEMORIES.map((memory, index) => {
        const isHeldByRabbit =
          isActive && rabbitTargetIndex === index && HELD_STATES.has(rabbitState);

        return (
          <MemoryFrame
            key={memory.id}
            memory={memory}
            index={index}
            isSelected={
              isActive &&
              (selectedMemoryIndex === index || rabbitTargetIndex === index)
            }
            isDimmed={
              (hasSelection && selectedMemoryIndex !== index) ||
              (isRabbitFetching && rabbitTargetIndex !== index)
            }
            isHeldByRabbit={isHeldByRabbit}
            shouldLoad={isActive}
            onSelect={requestMemory}
          />
        );
      })}
    </group>
  );
}
