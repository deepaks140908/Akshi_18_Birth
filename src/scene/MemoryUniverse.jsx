import { PHASES } from '../config/phases';
import { MEMORIES } from '../data/memories';
import { useExperience } from '../context/ExperienceContext';
import MemoryGarden from './MemoryGarden';
import MemoryFrame from './MemoryFrame';
import GalaDecor from './shared/GalaDecor';

/**
 * Phase 2 3D Scene: "OUR LITTLE MEMORIES"
 * Combines the floating emerald memory garden and reusable glass MemoryFrames.
 */
export default function MemoryUniverse() {
  const { currentPhase, selectedMemoryIndex, selectMemory } = useExperience();
  const isActive = currentPhase === PHASES.MEMORIES;
  const hasSelection = isActive && selectedMemoryIndex !== null;

  return (
    <group>
      <GalaDecor position={[0, 0, -12.0]} scale={1.15} variant="gallery" />
      <MemoryGarden dimmed={hasSelection} />

      {MEMORIES.map((memory, index) => (
        <MemoryFrame
          key={memory.id}
          memory={memory}
          index={index}
          isSelected={isActive && selectedMemoryIndex === index}
          isDimmed={hasSelection && selectedMemoryIndex !== index}
          shouldLoad={isActive}
          onSelect={selectMemory}
        />
      ))}
    </group>
  );
}
