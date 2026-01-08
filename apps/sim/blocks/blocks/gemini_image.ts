import { ImageIcon } from '@/components/icons'
import { AuthMode, type BlockConfig } from '@/blocks/types'
import type { GeminiImageResponse } from '@/tools/gemini/types'

export const GeminiImageBlock: BlockConfig<GeminiImageResponse> = {
	type: 'gemini_image',
	name: 'Gemini Image',
	description: 'Generate high-quality images with Gemini 3 Pro Image',
	authMode: AuthMode.ApiKey,
	longDescription:
		'Generate images up to 4K resolution using Google Gemini 3 Pro Image (Nano Banana Pro). Supports multiple aspect ratios including ultrawide 21:9 for cinematic content.',
	docsLink: 'https://docs.sim.ai/tools/gemini_image',
	category: 'tools',
	bgColor: '#4285F4',
	icon: ImageIcon,
	subBlocks: [
		{
			id: 'prompt',
			title: 'Prompt',
			type: 'long-input',
			required: true,
			placeholder: 'Describe the image you want to generate in detail...',
		},
		{
			id: 'aspectRatio',
			title: 'Aspect Ratio',
			type: 'dropdown',
			options: [
				{ label: '21:9 (Ultrawide - Cinematic)', id: '21:9' },
				{ label: '16:9 (Widescreen)', id: '16:9' },
				{ label: '9:16 (Portrait)', id: '9:16' },
				{ label: '1:1 (Square)', id: '1:1' },
				{ label: '3:2 (Classic)', id: '3:2' },
				{ label: '2:3 (Portrait Classic)', id: '2:3' },
				{ label: '4:3 (Standard)', id: '4:3' },
				{ label: '3:4 (Portrait Standard)', id: '3:4' },
				{ label: '5:4 (Large Format)', id: '5:4' },
				{ label: '4:5 (Social Media)', id: '4:5' },
			],
			value: () => '21:9',
		},
		{
			id: 'resolution',
			title: 'Resolution',
			type: 'dropdown',
			options: [
				{ label: '4K (4096px)', id: '4k' },
				{ label: '2K (2048px)', id: '2k' },
				{ label: '1K (1024px)', id: '1k' },
			],
			value: () => '4k',
		},
		{
			id: 'numberOfImages',
			title: 'Number of Images',
			type: 'dropdown',
			options: [
				{ label: '1 image', id: '1' },
				{ label: '2 images', id: '2' },
				{ label: '3 images', id: '3' },
				{ label: '4 images', id: '4' },
			],
			value: () => '1',
		},
		{
			id: 'temperature',
			title: 'Temperature',
			type: 'dropdown',
			options: [
				{ label: '1.0 (Recommended)', id: '1.0' },
				{ label: '0.8', id: '0.8' },
				{ label: '1.2', id: '1.2' },
				{ label: '1.5', id: '1.5' },
			],
			value: () => '1.0',
		},
		{
			id: 'apiKey',
			title: 'Google API Key',
			type: 'short-input',
			required: true,
			placeholder: 'Enter your Google AI Studio API key',
			password: true,
			connectionDroppable: false,
		},
	],
	tools: {
		access: ['gemini_image'],
		config: {
			tool: () => 'gemini_image',
			params: (params) => {
				if (!params.apiKey) {
					throw new Error('Google API key is required')
				}
				if (!params.prompt) {
					throw new Error('Prompt is required')
				}

				return {
					prompt: params.prompt,
					aspectRatio: params.aspectRatio || '21:9',
					resolution: params.resolution || '4k',
					numberOfImages: params.numberOfImages ? Number(params.numberOfImages) : 1,
					temperature: params.temperature ? Number(params.temperature) : 1.0,
					apiKey: params.apiKey,
				}
			},
		},
	},
	inputs: {
		prompt: { type: 'string', description: 'Image description prompt' },
		aspectRatio: { type: 'string', description: 'Image aspect ratio' },
		resolution: { type: 'string', description: 'Image resolution (1k, 2k, 4k)' },
		numberOfImages: { type: 'number', description: 'Number of images to generate' },
		temperature: { type: 'number', description: 'Generation temperature' },
		apiKey: { type: 'string', description: 'Google AI Studio API key' },
	},
	outputs: {
		imageBase64: { type: 'string', description: 'Base64 encoded image data' },
		imageUrl: { type: 'string', description: 'Data URL with base64 image' },
		mimeType: { type: 'string', description: 'Image MIME type' },
		width: { type: 'number', description: 'Image width in pixels' },
		height: { type: 'number', description: 'Image height in pixels' },
		aspectRatio: { type: 'string', description: 'Aspect ratio used' },
		resolution: { type: 'string', description: 'Resolution used' },
		model: { type: 'string', description: 'Model used for generation' },
	},
}
