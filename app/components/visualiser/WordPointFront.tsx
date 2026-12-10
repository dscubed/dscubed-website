import React from "react";
import { Html } from "@react-three/drei";

interface WordPointProps {
  word: string;
  position: [number, number, number];
  onSelect?: (word: string) => void;
}

// Component that renders a single word as a glowing, animated sphere with a text label
const WordPoint: React.FC<WordPointProps> = ({ word, position, onSelect }) => {
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        if (onSelect) onSelect(word);
      }}
    >
      <mesh>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshBasicMaterial color={"#c4c9d2"} />
      </mesh>
      {/* Word label above the sphere */}
      <Html
        // distanceFactor={20} 
        position={[0, 0.6, 0]}
      >
        <div
          className="py-[0.5rem] px-[1rem] sm:py-[0.4rem] sm:px-[0.8rem] text-[1.05rem] sm:text-[0.95rem] xs:text-[0.85rem] uppercase tracking-[0.03em] font-medium rounded-full"
          style={{
            backgroundColor: "rgba(255,255,255,0.05)",
            color: "white",
            whiteSpace: "nowrap",
            backdropFilter: "blur(4px)",
          }}
        >
          <p>{word}</p>
        </div>
      </Html>
    </group>
  );
};

export default WordPoint;
