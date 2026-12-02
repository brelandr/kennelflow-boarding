import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import {
	kennelflowBoardingWpReactExternal,
	kennelflowBoardingWpReactGlobals,
} from './scripts/wp-react-externals-vite.mjs';

export default defineConfig(
	{
		plugins: [ react() ],
		define: {
			'process.env.NODE_ENV': JSON.stringify( 'production' ),
		},
		build: {
			outDir: 'assets/dist',
			emptyOutDir: false,
			lib: {
				entry: 'assets/src/facility-settings.jsx',
				name: 'KennelFlowBoardingFacilitySettings',
				formats: [ 'iife' ],
				fileName: () => 'facility-settings.js',
			},
			rollupOptions: {
				external: kennelflowBoardingWpReactExternal,
				output: {
					globals: kennelflowBoardingWpReactGlobals,
					inlineDynamicImports: true,
					assetFileNames: 'facility-settings.[ext]',
				},
			},
		},
	}
);
