import Replicate from 'replicate';

const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });

/**
 * Generate a 1024x1024 image from a text prompt via Flux Schnell.
 * ~$0.003 per image, ~3 seconds wall time. Returns a URL hosted on replicate.delivery.
 */
export async function generateImage(prompt: string): Promise<string> {
  const output = (await replicate.run(
    'black-forest-labs/flux-schnell',
    {
      input: {
        prompt,
        aspect_ratio: '1:1',
        num_outputs: 1,
        output_format: 'webp',
        output_quality: 85,
        num_inference_steps: 4,
      },
    }
  )) as unknown as string[];

  if (!Array.isArray(output) || !output[0]) {
    throw new Error('Replicate returned no image');
  }
  return output[0];
}

/**
 * Generate several images in parallel (for multi-player reveals).
 */
export async function generateImages(prompts: string[]): Promise<string[]> {
  return Promise.all(prompts.map(generateImage));
}
