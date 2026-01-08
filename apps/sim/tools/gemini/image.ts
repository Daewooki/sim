import { createLogger } from '@/lib/logs/console/logger'
import type { ToolConfig } from '@/tools/types'
import type { GeminiImageParams, GeminiImageResponse } from './types'

const logger = createLogger('GeminiImageTool')

/**
 * Get image dimensions based on aspect ratio and resolution
 */
function getImageDimensions(
	aspectRatio: string,
	resolution: string
): { width: number; height: number } {
	const resolutionMap: Record<string, number> = {
		'1k': 1024,
		'2k': 2048,
		'4k': 4096,
	}

	const baseSize = resolutionMap[resolution] || 4096

	const ratioMap: Record<string, { width: number; height: number }> = {
		'1:1': { width: baseSize, height: baseSize },
		'16:9': { width: baseSize, height: Math.round((baseSize * 9) / 16) },
		'9:16': { width: Math.round((baseSize * 9) / 16), height: baseSize },
		'21:9': { width: baseSize, height: Math.round((baseSize * 9) / 21) },
		'3:2': { width: baseSize, height: Math.round((baseSize * 2) / 3) },
		'2:3': { width: Math.round((baseSize * 2) / 3), height: baseSize },
		'4:3': { width: baseSize, height: Math.round((baseSize * 3) / 4) },
		'3:4': { width: Math.round((baseSize * 3) / 4), height: baseSize },
		'5:4': { width: baseSize, height: Math.round((baseSize * 4) / 5) },
		'4:5': { width: Math.round((baseSize * 4) / 5), height: baseSize },
	}

	return ratioMap[aspectRatio] || { width: baseSize, height: baseSize }
}

export const geminiImageTool: ToolConfig<GeminiImageParams, GeminiImageResponse> = {
	id: 'gemini_image',
	name: 'Gemini Image Generation',
	description:
		'Generate high-quality images up to 4K resolution using Google Gemini 3 Pro Image (Nano Banana Pro)',
	version: '1.0.0',

	params: {
		prompt: {
			type: 'string',
			required: true,
			visibility: 'user-or-llm',
			description: 'Detailed description of the image to generate',
		},
		aspectRatio: {
			type: 'string',
			required: false,
			visibility: 'user-or-llm',
			description:
				'Aspect ratio: 1:1, 16:9, 9:16, 21:9, 3:2, 2:3, 4:3, 3:4, 5:4, 4:5 (default: 21:9)',
		},
		resolution: {
			type: 'string',
			required: false,
			visibility: 'user-or-llm',
			description: 'Resolution: 1k, 2k, 4k (default: 4k)',
		},
		numberOfImages: {
			type: 'number',
			required: false,
			visibility: 'user-only',
			description: 'Number of images to generate (1-4, default: 1)',
		},
		temperature: {
			type: 'number',
			required: false,
			visibility: 'user-only',
			description: 'Temperature for generation (0.0-2.0, default: 1.0, recommended: 1.0)',
		},
		apiKey: {
			type: 'string',
			required: true,
			visibility: 'user-only',
			description: 'Google AI Studio API key',
		},
	},

	request: {
		url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent',
		method: 'POST',
		headers: (params) => ({
			'Content-Type': 'application/json',
			'x-goog-api-key': params.apiKey,
		}),
		body: (params) => {
			const aspectRatio = params.aspectRatio || '21:9'
			const resolution = params.resolution || '4k'
			const numberOfImages = params.numberOfImages || 1
			const temperature = params.temperature !== undefined ? params.temperature : 1.0

			return {
				contents: [
					{
						parts: [
							{
								text: params.prompt,
							},
						],
					},
				],
				generationConfig: {
					responseModalities: ['IMAGE'],
					temperature: temperature,
					imageGenerationConfig: {
						aspectRatio: aspectRatio,
						resolution: resolution,
						numberOfImages: numberOfImages,
					},
				},
			}
		},
	},

	transformResponse: async (response: Response, params) => {
		try {
			if (!response.ok) {
				const errorText = await response.text()
				logger.error('Gemini API error:', {
					status: response.status,
					error: errorText,
				})
				throw new Error(`Gemini API error: ${response.status} - ${errorText}`)
			}

			const data = await response.json()

			// Extract image data from response
			const candidate = data.candidates?.[0]
			if (!candidate) {
				logger.error('No candidates in Gemini response:', data)
				throw new Error('No candidates in response')
			}

			const imagePart = candidate.content?.parts?.find(
				(part: { inlineData?: { mimeType?: string } }) =>
					part.inlineData?.mimeType ? part.inlineData.mimeType.indexOf('image/') === 0 : false
			)

			if (!imagePart?.inlineData) {
				logger.error('No image data in Gemini response:', data)
				throw new Error('No image data in response')
			}

			const base64Image = imagePart.inlineData.data
			const mimeType = imagePart.inlineData.mimeType

			const aspectRatio = params?.aspectRatio || '21:9'
			const resolution = params?.resolution || '4k'
			const dimensions = getImageDimensions(aspectRatio, resolution)

			logger.info('Gemini image generated successfully:', {
				mimeType,
				size: `${(base64Image.length * 0.75 / 1024 / 1024).toFixed(2)} MB`,
				dimensions,
			})

			return {
				success: true,
				output: {
					imageBase64: base64Image,
					imageUrl: `data:${mimeType};base64,${base64Image}`,
					mimeType: mimeType,
					aspectRatio: aspectRatio,
					resolution: resolution,
					width: dimensions.width,
					height: dimensions.height,
					prompt: params?.prompt || '',
					model: 'gemini-3-pro-image-preview',
				},
			}
		} catch (error) {
			logger.error('Error processing Gemini image response:', error)
			throw error
		}
	},

	outputs: {
		success: { type: 'boolean', description: 'Operation success status' },
		output: {
			type: 'object',
			description: 'Generated image data',
			properties: {
				imageBase64: { type: 'string', description: 'Base64 encoded image data' },
				imageUrl: { type: 'string', description: 'Data URL with base64 image' },
				mimeType: { type: 'string', description: 'Image MIME type' },
				aspectRatio: { type: 'string', description: 'Aspect ratio used' },
				resolution: { type: 'string', description: 'Resolution used' },
				width: { type: 'number', description: 'Image width in pixels' },
				height: { type: 'number', description: 'Image height in pixels' },
				prompt: { type: 'string', description: 'Prompt used for generation' },
				model: { type: 'string', description: 'Model used for generation' },
			},
		},
	},
}
