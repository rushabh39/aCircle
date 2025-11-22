import * as Remotion from 'remotion';
import * as Babel from '@babel/standalone';
import React from 'react';

export const evaluateCode = (code: string) => {
    try {
        // Transpile the code from TSX to JS with CommonJS modules
        const result = Babel.transform(code, {
            presets: [
                ['env', { modules: 'commonjs' }],
                'react',
                'typescript'
            ],
            filename: 'MyVideo.tsx',
        });

        if (!result.code) {
            throw new Error('No code generated');
        }

        // Create a mock require function
        const require = (moduleName: string) => {
            if (moduleName === 'remotion') {
                // Intercept Img component to auto-proxy remote URLs
                const ProxiedImg = (props: any) => {
                    let src = props.src;
                    if (typeof src === 'string' && (src.startsWith('http://') || src.startsWith('https://'))) {
                        src = `/api/proxy?url=${encodeURIComponent(src)}`;
                    }
                    return React.createElement(Remotion.Img, { ...props, src });
                };
                return { ...Remotion, Img: ProxiedImg };
            }
            if (moduleName === 'react') return React;
            throw new Error(`Module '${moduleName}' not found`);
        };

        // Create exports and module objects
        const exports: any = {};
        const module = { exports };

        // Create a function to execute the code
        // We pass 'require', 'module', 'exports', and 'React' (for JSX)
        const func = new Function('require', 'module', 'exports', 'React', result.code);

        // Execute the function
        func(require, module, exports, React);

        // Check if MyVideo was exported (support both named and default exports)
        let Component = module.exports.MyVideo || module.exports.default || exports.MyVideo;

        // If not found, look for any exported component
        if (!Component) {
            const allExports = { ...module.exports, ...exports };
            const firstExport = Object.values(allExports).find(exp => typeof exp === 'function');
            if (firstExport) {
                Component = firstExport;
            }
        }

        if (!Component) {
            throw new Error('No component was exported. Please export a component (e.g., "export const MyVideo = ...")');
        }

        // Check for metadata exports
        const durationInFrames = module.exports.durationInFrames || exports.durationInFrames;
        const fps = module.exports.fps || exports.fps;
        const compositionWidth = module.exports.compositionWidth || exports.compositionWidth;
        const compositionHeight = module.exports.compositionHeight || exports.compositionHeight;

        return {
            component: Component,
            durationInFrames,
            fps,
            compositionWidth,
            compositionHeight,
            error: null
        };
    } catch (err) {
        return { component: null, error: err instanceof Error ? err.message : String(err) };
    }
};
