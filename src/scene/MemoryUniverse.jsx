import { PHASES } from '../config/phases';
import { MEMORIES } from '../data/memories';
import { useExperience } from '../context/ExperienceContext';
import MemoryGarden from './MemoryGarden';
import MemoryFrame from './MemoryFrame';
import MemoryRabbit3D from './MemoryRabbit3D';
import GalaDecor from './shared/GalaDecor';

const HELD_STATES = new Set([
  'PICKING_UP_PHOTO',
  'CARRYING_PHOTO',
  'PRESENTING_PHOTO',
  'VIEWER_OPEN',
  'RETURNING_CURRENT_PHOTO',
]);

/**
 * Phase 2 3D Scene: "OUR LITTLE MEMORIES"
 * Combines the meadow memory garden, glass MemoryFrames, and the cute
 * 3D Memory Rabbit driven by the strict single-source-of-truth state machine.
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
    advanceRabbitAfterPlace,
    finishRabbitReturnToIdle,
  } = useExperience();

  const isActive = currentPhase === PHASES.MEMORIES;
  const isViewerOpen = isActive && rabbitState === 'VIEWER_OPEN' && selectedMemoryIndex !== null;
  const isRabbitBusy = isActive && rabbitState !== 'IDLE' && rabbitState !== 'VIEWER_OPEN';

  return (
    <group>
      <GalaDecor position={[0, 0, -12.0]} scale={1.15} variant="gallery" />
      <MemoryGarden dimmed={isViewerOpen} />

      <MemoryRabbit3D
        isActive={isActive}
        rabbitState={rabbitState}
        targetMemoryIndex={rabbitTargetIndex}
        onStateChange={setRabbitState}
        onPresentComplete={openViewerFromRabbit}
        onPlaceComplete={advanceRabbitAfterPlace}
        onReturnComplete={finishRabbitReturnToIdle}
      />

      {MEMORIES.map((memory, index) => {
        const isHeldByRabbit =
          isActive && rabbitTargetIndex === index && HELD_STATES.has(rabbitState);
        const isTargeted =
          isActive && rabbitTargetIndex === index && rabbitState !== 'IDLE';

        return (
          <MemoryFrame
            key={memory.id}
            memory={memory}
            index={index}
            // NEVER fly the frame forward to the camera before the rabbit fetches and presents it
            isSelected={false}
            isTargeted={isTargeted}
            isDimmed={
              (isViewerOpen && selectedMemoryIndex !== index) ||
              (isRabbitBusy && rabbitTargetIndex !== index)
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
