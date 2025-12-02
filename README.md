# 🖼️ Image-to-Image Prompt Editor (Next.js + Tailwind + shadcn/ui)

This project lets users **upload an image**, **enter a prompt**, and
receive an **AI-modified version** of the image using a **free Hugging
Face API**.

## ✨ Features

-   Next.js frontend (TypeScript + React)
-   TailwindCSS styling
-   shadcn/ui components
-   lucide-react icons
-   Drag-and-drop image upload
-   Prompt input
-   Model selection (3 different models)
-   Sends image + prompt to a **free Hugging Face inference endpoint**
-   Displays generated output
-   Download generated images

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
```bash
npm install
```

2. **Required:** Add your Hugging Face API key to `.env.local`:
```
HUGGINGFACE_API_KEY=your_api_key_here
```

**Important:** The new router endpoint requires an API key. Get your free API key from:
- Visit https://huggingface.co/settings/tokens
- Create a new token with "Read" permissions
- Copy the token and add it to `.env.local`

**Note:** You may need to create a fine-grained token with "Make calls to Inference Providers" permission for some models.

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🎨 Available Models

### Stable Diffusion XL --- Image-to-Image

https://router.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0

### Instant-ID (Face-preserving image editing)

https://router.huggingface.co/models/InstantX/InstantID

### Realistic Vision -- Img2Img

https://router.huggingface.co/models/SG161222/Realistic_Vision_V6.0_B1_noVAE

**Note:** Hugging Face has migrated from `api-inference.huggingface.co` to `router.huggingface.co`. The project now uses the new router endpoint.

## 📁 Project Structure

```
├── app/
│   ├── api/
│   │   └── image-to-image/
│   │       └── route.ts          # API route for Hugging Face
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main page component
├── components/
│   └── ui/                       # shadcn/ui components
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── select.tsx
│       └── textarea.tsx
├── lib/
│   └── utils.ts                  # Utility functions
└── package.json
```

## 🔧 API Route Example

The API route handles image-to-image transformation:

```typescript
export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const imageFile = formData.get("image") as File;
  const prompt = formData.get("prompt") as string;
  const model = formData.get("model") as string;

  // Create FormData for Hugging Face API
  const hfFormData = new FormData();
  hfFormData.append("image", imageFile);
  hfFormData.append("prompt", prompt);

  // Call Hugging Face API
  const response = await fetch(apiUrl, {
    method: "POST",
    body: hfFormData,
  });

  const blob = await response.blob();
  return new NextResponse(blob, {
    headers: { "Content-Type": "image/png" },
  });
}
```

## 🛠️ Build for Production

```bash
npm run build
npm start
```

## 📝 License

MIT
