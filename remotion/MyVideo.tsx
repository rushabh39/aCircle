import { AbsoluteFill, useCurrentFrame } from 'remotion';

export const MyVideo = () => {
  // This number changes 30 times per second (like a clock ticking)
  const frame = useCurrentFrame();
  
  // Calculate how much to move the text (left to right)
  const translateX = frame * 5; // Moves 5 pixels per frame
  
  return (
    <AbsoluteFill 
      style={{
        backgroundColor: '#4338ca', // Purple background
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: 60,
        color: 'white',
      }}
    >
      <div style={{ transform: `translateX(${translateX}px)` }}>
        Hello World! 👋
      </div>
    </AbsoluteFill>
  );
};
