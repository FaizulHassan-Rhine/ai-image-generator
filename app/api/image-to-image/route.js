import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const imageFile = formData.get("image");
    const prompt = formData.get("prompt");
    const style = formData.get("style") || "realistic";
    const model = formData.get("model") || "pollinations";

    if (!prompt) {
      return NextResponse.json(
        { error: "No prompt provided" },
        { status: 400 }
      );
    }

    // Enhanced prompt for better results
    const enhancedPrompt = `${prompt}, ${style} style, high quality, detailed, professional, 4k, ultra high resolution, sharp focus`;

    // Model 1: Pollinations.AI (Free, unlimited, up to 1024x1024)
    if (model === "pollinations" || model === "pollinations-turbo") {
      try {
        const size = model === "pollinations-turbo" ? "1024" : "1792";
        const modelParam = model === "pollinations-turbo" ? "turbo" : "flux";
        
        const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(enhancedPrompt)}?width=${size}&height=${size}&model=${modelParam}&nologo=true&enhance=true&seed=${Date.now()}`;
        
        const response = await fetch(pollinationsUrl);
        
        if (response.ok) {
          const blob = await response.blob();
          return new NextResponse(blob, {
            headers: {
              "Content-Type": "image/png",
              "X-Generation-Method": "pollinations",
            },
          });
        }
      } catch (error) {
        console.error("Pollinations error:", error);
      }
    }

    // Model 2: Puter.js API (Free, unlimited, multiple models)
    // Works with: gpt-image-1, dall-e-2, flux-schnell, stable-diffusion-xl
    if (model === "puter-flux" || model === "puter-dalle" || model === "puter-sdxl") {
      try {
        const puterModel = 
          model === "puter-flux" ? "flux-schnell" :
          model === "puter-dalle" ? "dall-e-2" : 
          "stable-diffusion-xl";
        
        // Puter requires client-side implementation, so we'll use their API endpoint
        const puterResponse = await fetch("https://api.puter.com/drivers/call", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            interface: "puter-image-generation",
            driver: puterModel,
            method: "generate",
            args: {
              prompt: enhancedPrompt,
              quality: "high"
            }
          }),
        });

        if (puterResponse.ok) {
          const data = await puterResponse.json();
          // Puter returns base64 or URL
          if (data.result?.image) {
            const imageResponse = await fetch(data.result.image);
            const blob = await imageResponse.blob();
            return new NextResponse(blob, {
              headers: {
                "Content-Type": "image/png",
                "X-Generation-Method": "puter",
              },
            });
          }
        }
      } catch (error) {
        console.error("Puter error:", error);
      }
    }

    // Model 3: Prodia API (Free tier, fast, 512x512 - 1024x1024)
    if (model === "prodia-sdxl" || model === "prodia-sd") {
      try {
        const prodiaModel = model === "prodia-sdxl" ? 
          "sdxl_base_v1-0.safetensors [be9edd61]" : 
          "realisticVisionV51_v51VAE.safetensors [15012c53]";
        
        // Generate image
        const generateResponse = await fetch("https://api.prodia.com/v1/job", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Prodia-Key": process.env.PRODIA_API_KEY || "public-key",
          },
          body: JSON.stringify({
            model: prodiaModel,
            prompt: enhancedPrompt,
            negative_prompt: "low quality, blurry, distorted, bad anatomy",
            steps: 25,
            cfg_scale: 7,
            seed: -1,
            sampler: "DPM++ 2M Karras",
            width: 1024,
            height: 1024,
          }),
        });

        if (generateResponse.ok) {
          const { job } = await generateResponse.json();
          
          // Poll for completion
          let attempts = 0;
          while (attempts < 30) {
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const statusResponse = await fetch(`https://api.prodia.com/v1/job/${job}`, {
              headers: {
                "X-Prodia-Key": process.env.PRODIA_API_KEY || "public-key",
              },
            });
            
            const status = await statusResponse.json();
            
            if (status.status === "succeeded") {
              const imageResponse = await fetch(status.imageUrl);
              const blob = await imageResponse.blob();
              return new NextResponse(blob, {
                headers: {
                  "Content-Type": "image/png",
                  "X-Generation-Method": "prodia",
                },
              });
            }
            
            if (status.status === "failed") break;
            attempts++;
          }
        }
      } catch (error) {
        console.error("Prodia error:", error);
      }
    }

    // Fallback to Pollinations (always works, no API key)
    const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(enhancedPrompt)}?width=1024&height=1024&model=flux&nologo=true&seed=${Date.now()}`;
    const fallbackResponse = await fetch(fallbackUrl);

    if (fallbackResponse.ok) {
      const blob = await fallbackResponse.blob();
      return new NextResponse(blob, {
        headers: {
          "Content-Type": "image/png",
          "X-Generation-Method": "pollinations-fallback",
        },
      });
    }

    return NextResponse.json(
      { error: "All image generation methods failed" },
      { status: 500 }
    );

  } catch (error) {
    console.error("Error processing image:", error);
    return NextResponse.json(
      { 
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}