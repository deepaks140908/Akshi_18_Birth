import { useCallback, useEffect, useState } from 'react';
import { PHASES } from '../config/phases';
import { MEMORIES } from '../data/memories';
import { useExperience } from '../context/ExperienceContext';
import MemoryGarden from './MemoryGarden';
import MemoryFrame from './MemoryFrame';
import MemoryRabbit3D from './MemoryRabbit3D';
import GalaDecor from './shared/GalaDecor';

/**
 * Phase 2 3D Scene: "OUR LITTLE MEMORIES"
 * Combines the meadow memory garden, glass MemoryFrames, and the cute
 * 3D Memory Rabbit that walks to the clicked photo, picks it up with both
 * paws, and presents it before opening the existing MemoryViewer.
 */
export default function MemoryUniverse() {
  const { currentPhase, selectedMemoryIndex, selectMemory } = useExperience();
  const isActive = currentPhase === PHASES.MEMORIES;
  const [pendingMemoryIndex, setPendingMemoryIndex] = useState(null);

  const hasSelection = isActive && selectedMemoryIndex !== null;
  const rabbitTargetIndex =
    selectedMemoryIndex !== null ? selectedMemoryIndex : pendingMemoryIndex;

  // Reset pending fetch state when leaving Memories or closing viewer
  useEffect(() => {
    if (!isActive || selectedMemoryIndex === null) {
      const id = setTimeout(() => {
        if (!isActive) setPendingMemoryIndex(null);
      }, 0);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [isActive, selectedMemoryIndex]);

  const handleFrameClick = useCallback(
    (index) => {
      if (!isActive) return;
      // Prevent overlapping rabbit fetch animations on repeated clicks
      if (pendingMemoryIndex !== null || selectedMemoryIndex !== null) return;
      setPendingMemoryIndex(index);
    },
    [isActive, pendingMemoryIndex, selectedMemoryIndex]
  );

  const handleRabbitPresentComplete = useCallback(
    (index) => {
      setPendingMemoryIndex(null);
      if (index !== null && index !== undefined) {
        selectMemory(index);
      }
    },
    [selectMemory]
  );

  return (
    <group>
      <GalaDecor position={[0, 0, -12.0]} scale={1.15} variant="gallery" />
      <MemoryGarden dimmed={hasSelection} />

      <MemoryRabbit3D
        isActive={isActive}
        targetMemoryIndex={rabbitTargetIndex}
        isViewerOpen={hasSelection}
        onPresentComplete={handleRabbitPresentComplete}
      />

      {MEMORIES.map((memory, index) => (
        <MemoryFrame
          key={memory.id}
          memory={memory}
          index={index}
          isSelected={
            isActive &&
            (selectedMemoryIndex === index || pendingMemoryIndex === index)
          }
          isDimmed={
            (hasSelection && selectedMemoryIndex !== index) ||
            (pendingMemoryIndex !== null && pendingMemoryIndex !== index)
          }
          shouldLoad={isActive}
          onSelect={handleFrameClick}
        />
      ))}
    </group>
  );
}
