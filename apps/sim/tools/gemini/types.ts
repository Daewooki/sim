/**
 * Gemini Image Generation Types
 */

export interface GeminiImageParams {
	prompt: string
	aspectRatio?: '1:1' | '16:9' | '9:16' | '21:9' | '3:2' | '2:3' | '4:3' | '3:4' | '5:4' | '4:5'
	resolution?: '1k' | '2k' | '4k'
	numberOfImages?: number
	apiKey: string
	temperature?: number
}

export interface GeminiImageResponse {
	success: boolean
	output: {
		imageBase64: string
		imageUrl: string
		mimeType: string
		aspectRatio: string
		resolution: string
		width: number
		height: number
		prompt: string
		model: string
	}
}

export interface GeminiImageGenerationConfig {
	aspectRatio: string
	resolution: string
	numberOfImages: number
}

export interface GeminiImageRequestBody {
	contents: Array<{
		parts: Array<{
			text: string
		}>
	}>
	generationConfig: {
		responseModalities: string[]
		temperature?: number
		imageGenerationConfig: GeminiImageGenerationConfig
	}
}
