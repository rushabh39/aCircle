'use client';

import { useState, useEffect } from 'react';
import { Player } from '@remotion/player';
import Editor from '@monaco-editor/react';
import { Composition } from 'remotion';
import { evaluateCode } from '../utils/evaluator';
import { MyVideo as InitialVideo } from '../remotion/MyVideo';

// Default code that users can edit
const defaultCode = `
import { AbsoluteFill, useCurrentFrame } from 'remotion';

export const durationInFrames = 150;
export const fps = 30;
export const compositionWidth = 1920;
export const compositionHeight = 1080;

export const MyVideo = () => {
  const frame = useCurrentFrame();
  const translateX = frame * 5;
  
  return (
    <AbsoluteFill style={{
      backgroundColor: '#4338ca',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: 60,
      color: 'white',
      fontFamily: 'sans-serif',
    }}>
      <div style={{ transform: \`translateX(\${translateX}px)\` }}>
        Hello World! 👋
      </div>
    </AbsoluteFill>
  );
};
`;

export default function Home() {
  const [code, setCode] = useState(defaultCode);
  const [VideoComponent, setVideoComponent] = useState<React.ComponentType>(() => InitialVideo);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  // Metadata state
  const [durationInFrames, setDurationInFrames] = useState(150);
  const [fps, setFps] = useState(30);
  const [width, setWidth] = useState(1920);
  const [height, setHeight] = useState(1080);

  useEffect(() => {
    const result = evaluateCode(code);
    if (result.error) {
      setError(result.error);
    } else if (result.component) {
      setVideoComponent(() => result.component!);

      // Update metadata if found
      if (typeof result.durationInFrames === 'number') setDurationInFrames(result.durationInFrames);
      if (typeof result.fps === 'number') setFps(result.fps);
      if (typeof result.compositionWidth === 'number') setWidth(result.compositionWidth);
      if (typeof result.compositionHeight === 'number') setHeight(result.compositionHeight);

      setError(null);
    }
  }, [code]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImageUrl(url);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#1f2937' }}>

      {/* Left side: Code Editor */}
      <div style={{ width: '50%', padding: '20px', display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ color: 'white', marginBottom: '10px' }}>Edit Your Video Code</h2>

        {/* Image Upload Section */}
        <div style={{
          marginBottom: '20px',
          padding: '15px',
          backgroundColor: '#374151',
          borderRadius: '8px',
          border: '1px solid #4b5563'
        }}>
          <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '10px' }}>Upload Image for Animation</h3>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ color: 'white', marginBottom: '10px' }}
          />
          {imageUrl && (
            <div style={{ marginTop: '10px' }}>
              <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '5px' }}>
                Image URL (copy this into your code):
              </p>
              <div style={{
                display: 'flex',
                gap: '10px',
                alignItems: 'center'
              }}>
                <input
                  readOnly
                  value={imageUrl}
                  style={{
                    flex: 1,
                    padding: '8px',
                    backgroundColor: '#1f2937',
                    border: '1px solid #4b5563',
                    color: '#e5e7eb',
                    borderRadius: '4px',
                    fontSize: '12px'
                  }}
                />
                <button
                  onClick={() => navigator.clipboard.writeText(imageUrl)}
                  style={{
                    padding: '8px 12px',
                    backgroundColor: '#4f46e5',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  Copy
                </button>
              </div>
              <div style={{ marginTop: '10px' }}>
                <img
                  src={imageUrl}
                  alt="Preview"
                  style={{ maxHeight: '100px', borderRadius: '4px' }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Remote Image URL Section */}
        <div style={{
          marginBottom: '20px',
          padding: '15px',
          backgroundColor: '#374151',
          borderRadius: '8px',
          border: '1px solid #4b5563'
        }}>
          <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '10px' }}>Use Remote Image URL</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              placeholder="https://example.com/image.png"
              style={{
                flex: 1,
                padding: '8px',
                backgroundColor: '#1f2937',
                border: '1px solid #4b5563',
                color: '#e5e7eb',
                borderRadius: '4px',
                fontSize: '12px'
              }}
              id="remote-url-input"
            />
            <button
              onClick={() => {
                const input = document.getElementById('remote-url-input') as HTMLInputElement;
                if (input && input.value) {
                  navigator.clipboard.writeText(input.value);
                }
              }}
              style={{
                padding: '8px 12px',
                backgroundColor: '#4f46e5',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Copy
            </button>
          </div>
          <p style={{ color: '#9ca3af', fontSize: '12px', marginTop: '5px' }}>
            Paste a URL above and copy it to use in your code: <code>{'<Img src="..." />'}</code>
          </p>
        </div>

        <Editor
          height="60vh"
          defaultLanguage="typescript"
          value={code}
          onChange={(value) => setCode(value || '')}
          theme="vs-dark"
        />
        {error && (
          <div style={{
            marginTop: '10px',
            padding: '10px',
            backgroundColor: '#ef4444',
            color: 'white',
            borderRadius: '4px',
            fontFamily: 'monospace',
            whiteSpace: 'pre-wrap'
          }}>
            {error}
          </div>
        )}
      </div>

      {/* Right side: Video Preview */}
      <div style={{ width: '50%', padding: '20px' }}>
        <h2 style={{ color: 'white', marginBottom: '10px' }}>Preview</h2>
        <Player
          component={VideoComponent}
          durationInFrames={durationInFrames}
          compositionWidth={width}
          compositionHeight={height}
          fps={fps}
          style={{ width: '100%' }}
          controls
        />

        <div style={{ marginTop: '20px', color: 'white', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <div>
            <label style={{ marginRight: '10px', color: '#9ca3af' }}>Duration (frames):</label>
            <input
              type="number"
              value={durationInFrames}
              onChange={(e) => setDurationInFrames(Number(e.target.value))}
              style={{
                padding: '5px',
                borderRadius: '4px',
                border: '1px solid #4b5563',
                backgroundColor: '#374151',
                color: 'white',
                width: '80px'
              }}
            />
          </div>
          <div>
            <label style={{ marginRight: '10px', color: '#9ca3af' }}>FPS:</label>
            <input
              type="number"
              value={fps}
              onChange={(e) => setFps(Number(e.target.value))}
              style={{
                padding: '5px',
                borderRadius: '4px',
                border: '1px solid #4b5563',
                backgroundColor: '#374151',
                color: 'white',
                width: '60px'
              }}
            />
          </div>
          <div>
            <label style={{ marginRight: '10px', color: '#9ca3af' }}>Width:</label>
            <input
              type="number"
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              style={{
                padding: '5px',
                borderRadius: '4px',
                border: '1px solid #4b5563',
                backgroundColor: '#374151',
                color: 'white',
                width: '80px'
              }}
            />
          </div>
          <div>
            <label style={{ marginRight: '10px', color: '#9ca3af' }}>Height:</label>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              style={{
                padding: '5px',
                borderRadius: '4px',
                border: '1px solid #4b5563',
                backgroundColor: '#374151',
                color: 'white',
                width: '80px'
              }}
            />
          </div>
        </div>

        <button
          style={{
            marginTop: '20px',
            padding: '15px 30px',
            backgroundColor: '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            cursor: 'pointer',
          }}
          onClick={async () => {
            try {
              // @ts-ignore
              const { renderMediaOnWeb } = await import('@remotion/web-renderer');

              // @ts-ignore
              const result = await renderMediaOnWeb({
                codec: 'h264',
                // @ts-ignore
                compositionWidth: width,
                // @ts-ignore
                compositionHeight: height,
                fps,
                durationInFrames,
                imageFormat: 'jpeg',
                // @ts-ignore
                element: (
                  <Composition
                    id="Download"
                    component={VideoComponent}
                    durationInFrames={durationInFrames}
                    fps={fps}
                    width={width}
                    height={height}
                  />
                )
              });

              // Handle both Blob and ArrayBuffer return types
              const blob = result instanceof Blob ? result : new Blob([result], { type: 'video/mp4' });

              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'video.mp4';
              a.click();
              URL.revokeObjectURL(url);
            } catch (err) {
              console.error(err);
              alert('Download failed: ' + (err instanceof Error ? err.message : String(err)));
            }
          }}
        >
          Download Video
        </button>
      </div>
    </div>
  );
}
