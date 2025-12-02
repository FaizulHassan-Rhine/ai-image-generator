"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, Loader2, Download, Image as ImageIcon, Sparkles, Info, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [model, setModel] = useState("pollinations");
  const fileInputRef = useRef(null);
  const dragCounter = useRef(0);

  const models = [
    { 
      value: "pollinations", 
      label: "Pollinations FLUX", 
      badge: "FREE", 
      resolution: "1792x1792",
      description: "Best free option, high quality"
    },
    { 
      value: "pollinations-turbo", 
      label: "Pollinations Turbo", 
      badge: "FREE PREMIUM", 
      resolution: "1024x1024",
      description: "Faster generation, good quality"
    },
    { 
      value: "puter-flux", 
      label: "Puter FLUX Schnell", 
      badge: "FREE", 
      resolution: "1024x1024",
      description: "Fast and free"
    },
    { 
      value: "puter-dalle", 
      label: "Puter DALL-E 2", 
      badge: "FREE", 
      resolution: "1024x1024",
      description: "OpenAI's DALL-E 2"
    },
    { 
      value: "puter-sdxl", 
      label: "Puter SDXL", 
      badge: "FREE", 
      resolution: "1024x1024",
      description: "Stable Diffusion XL"
    },
    { 
      value: "prodia-sdxl", 
      label: "Prodia SDXL", 
      badge: "FREE TIER", 
      resolution: "1024x1024",
      description: "Fast SDXL generation"
    },
    { 
      value: "prodia-sd", 
      label: "Prodia Realistic Vision", 
      badge: "FREE TIER", 
      resolution: "1024x1024",
      description: "Photorealistic results"
    },
  ];

  const selectedModelInfo = models.find(m => m.value === model);

  const handleFileSelect = useCallback((file) => {
    if (file && file.type.startsWith("image/")) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError(null);
      setGeneratedImage(null);
    } else {
      setError("Please select a valid image file");
    }
  }, []);

  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      e.currentTarget.classList.add("border-black", "bg-gray-50");
    }
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      e.currentTarget.classList.remove("border-black", "bg-gray-50");
    }
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    e.currentTarget.classList.remove("border-black", "bg-gray-50");

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  }, [handleFileSelect]);

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    setLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const formData = new FormData();
      if (image) {
        formData.append("image", image);
      }
      formData.append("prompt", prompt);
      formData.append("model", model);

      const response = await fetch("/api/image-to-image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(errorData.error || "Failed to generate image");
      }

      const blob = await response.blob();
      const imageUrl = URL.createObjectURL(blob);
      setGeneratedImage(imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement("a");
      link.href = generatedImage;
      link.download = `ai-generated-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleReset = () => {
    setImage(null);
    setImagePreview(null);
    setPrompt("");
    setGeneratedImage(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-8 h-8 text-black" />
            <h1 className="text-4xl sm:text-5xl font-bold text-black tracking-tight">
              AI Image Generator
            </h1>
          </div>
          <p className="text-lg text-black/70 mb-6 max-w-2xl mx-auto">
            Transform your imagination into stunning visuals with AI-powered image generation
          </p>
        </div>

        <div className={`grid grid-cols-1 gap-6 md:gap-8 mb-12 ${(loading || generatedImage) ? 'lg:grid-cols-2' : ''}`}>
          {/* Left Side - Side by side initially, stacked when processing */}
          <div className={`grid gap-4 md:gap-6 ${(loading || generatedImage) ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
            {/* Section 1: Model & Style Selection */}
            <Card className="border border-black/10 shadow-sm h-fit">
              <CardHeader className="border-b border-black/10 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <Palette className="w-5 h-5 text-black" />
                  <CardTitle className="text-xl font-semibold text-black">
                    Settings
                  </CardTitle>
                </div>
                <CardDescription className="text-black/60 text-sm">
                  Choose your AI model
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-5">
                {/* Model Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-black flex items-center gap-2">
                    AI Model
                    {selectedModelInfo && (
                      <Badge variant={selectedModelInfo.badge === "FREE" ? "default" : "secondary"} className="text-xs bg-yellow-400 text-black border border-yellow-400 hover:bg-yellow-400 hover:text-black">
                        {selectedModelInfo.badge}
                      </Badge>
                    )}
                  </label>
                  <Select value={model} onValueChange={setModel}>
                    <SelectTrigger className="h-10 border border-black/20 bg-white text-black hover:border-black/40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-black/20">
                      {models.map((m) => (
                        <SelectItem key={m.value} value={m.value} className="text-black">
                          <div className="flex items-center justify-between w-full">
                            <span>{m.label}</span>
                            <Badge variant="outline" className="ml-2 text-xs border-black/20">
                              {m.resolution}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedModelInfo && (
                    <div className="flex items-start gap-2 text-xs text-black/60 bg-gray-50 p-2 rounded border border-black/10">
                      <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{selectedModelInfo.description}</span>
                    </div>
                  )}
                </div>

                {/* Try these prompts */}
                <div className="space-y-3 pt-2">
                  <p className="text-sm font-medium text-black">Try these prompts:</p>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="p-3 rounded-lg border border-black/10 bg-gray-50/50 cursor-pointer" onClick={() => setPrompt("a serene landscape with mountains and a lake at sunset")}>
                      <p className="text-xs text-black/70">🌄 "a serene landscape with mountains and a lake at sunset"</p>
                    </div>
                    <div className="p-3 rounded-lg border border-black/10 bg-gray-50/50 cursor-pointer" onClick={() => setPrompt("a futuristic city with neon lights and flying cars")}>
                      <p className="text-xs text-black/70">🏙️ "a futuristic city with neon lights and flying cars"</p>
                    </div>
                    <div className="p-3 rounded-lg border border-black/10 bg-gray-50/50 cursor-pointer" onClick={() => setPrompt("a cute cat wearing a space helmet, digital art")}>
                      <p className="text-xs text-black/70">🐱 "a cute cat wearing a space helmet, digital art"</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Section 2: Image Upload & Prompt */}
            <Card className="border border-black/10 shadow-sm h-fit">
              <CardHeader className="border-b border-black/10 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-5 h-5 text-black" />
                  <CardTitle className="text-xl font-semibold text-black">
                    Create Your Image
                  </CardTitle>
                </div>
                <CardDescription className="text-black/60 text-sm">
                  Upload a reference image and enter your prompt
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-5">
                {/* Image Upload */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-black">
                    Reference Image <span className="text-black/50 font-normal">(Optional)</span>
                  </label>
                  <div
                    className="border-2 border-dashed border-black/20 rounded-lg p-4 text-center cursor-pointer transition-colors hover:border-black/40 hover:bg-gray-50/50"
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileInputChange}
                      className="hidden"
                    />
                    {imagePreview ? (
                      <div className="space-y-2">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="max-h-20 mx-auto rounded border border-black/10"
                        />
                        <p className="text-xs text-black/50">
                          Click to change
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="mx-auto w-10 h-10 rounded-full bg-black/5 flex items-center justify-center">
                          <Upload className="w-5 h-5 text-black/40" />
                        </div>
                        <p className="text-xs font-medium text-black/70">
                          Drag & drop or click
                        </p>
                        <p className="text-xs text-black/50">
                          PNG, JPG, WEBP
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Prompt Input */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-black">Prompt</label>
                  <Textarea
                    placeholder="Describe what you want to create..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={4}
                    className="resize-none border border-black/20 focus:border-black/40 focus:ring-1 focus:ring-black/20 bg-white text-black placeholder:text-black/30"
                  />
                </div>

                {/* Error Display */}
                {error && (
                  <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
                    {error}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={handleGenerate}
                    disabled={loading || !prompt.trim()}
                    className="flex-1 h-11 bg-yellow-400 hover:bg-yellow-500 text-black font-medium border border-black/20 shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Generate
                      </>
                    )}
                  </Button>
                  {(image || generatedImage) && (
                    <Button
                      onClick={handleReset}
                      variant="outline"
                      disabled={loading}
                      className="h-11 px-4 border border-black/20 hover:bg-black hover:text-white transition-colors"
                    >
                      Reset
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Side - Output Section (Only show when loading or has image) */}
          {(loading || generatedImage) && (
            <Card className="border border-black/10 shadow-sm w-full">
              <CardHeader className="border-b border-black/10 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <ImageIcon className="w-5 h-5 text-black" />
                  <CardTitle className="text-xl font-semibold text-black">
                    Generated Image
                  </CardTitle>
                </div>
                <CardDescription className="text-black/60 text-sm">
                  Your AI-generated image will appear here
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                {generatedImage ? (
                  <div className="space-y-4">
                    <div className="relative rounded-lg overflow-hidden border border-black/10 bg-gray-50">
                      <img
                        src={generatedImage}
                        alt="Generated"
                        className="w-full h-auto"
                      />
                    </div>
                    <Button
                      onClick={handleDownload}
                      className="w-full h-11 bg-yellow-400 hover:bg-yellow-500 text-black font-medium border border-black/20 shadow-sm hover:shadow transition-all"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                ) : loading ? (
                  <div className="flex flex-col items-center justify-center py-12 md:py-20 space-y-4 md:space-y-6 min-h-[400px] md:min-h-[500px]">
                    {/* Beautiful Loading Animation */}
                    <div className="relative">
                      <div className="w-16 h-16 md:w-24 md:h-24 rounded-full border-4 border-gray-200"></div>
                      <div className="w-16 h-16 md:w-24 md:h-24 rounded-full border-4 border-transparent border-t-yellow-400 absolute top-0 left-0 animate-spin"></div>
                      <div className="w-16 h-16 md:w-24 md:h-24 rounded-full border-4 border-transparent border-r-black absolute top-0 left-0 animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-yellow-400 animate-pulse" />
                      </div>
                    </div>
                    
                    {/* Animated Text */}
                    <div className="text-center space-y-2 px-4">
                      <p className="text-base md:text-lg font-semibold text-black">
                        Creating your masterpiece...
                      </p>
                      <div className="flex items-center justify-center gap-1">
                        <span className="w-2 h-2 bg-black rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
                        <span className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                        <span className="w-2 h-2 bg-black rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                      </div>
                      <p className="text-xs md:text-sm text-black/60 mt-4">
                        This may take 10-30 seconds
                      </p>
                    </div>

                    {/* Progress Bar Animation */}
                    <div className="w-full max-w-xs h-1.5 md:h-2 bg-gray-200 rounded-full overflow-hidden border border-black/20">
                      <div className="h-full bg-yellow-400 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Tips Section */}
        <Card className="border border-black/10 shadow-sm">
          <CardHeader className="border-b border-black/10 pb-4">
            <div className="flex items-center gap-2">
              <Info className="w-5 h-5 text-black" />
              <CardTitle className="text-lg font-semibold text-black">
                Tips for Better Results
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 rounded-lg border border-black/10 hover:bg-gray-50/50 transition-colors">
                <Sparkles className="w-5 h-5 text-black/60 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm text-black mb-1">Be Specific</p>
                  <p className="text-xs text-black/50 leading-relaxed">Include details about lighting, colors, and mood in your prompts</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg border border-black/10 hover:bg-gray-50/50 transition-colors">
                <Palette className="w-5 h-5 text-black/60 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm text-black mb-1">Mention Style</p>
                  <p className="text-xs text-black/50 leading-relaxed">Specify the art style you want for better results</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg border border-black/10 hover:bg-gray-50/50 transition-colors">
                <ImageIcon className="w-5 h-5 text-black/60 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm text-black mb-1">Use References</p>
                  <p className="text-xs text-black/50 leading-relaxed">Upload reference images to guide the generation process</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg border border-black/10 hover:bg-gray-50/50 transition-colors">
                <Info className="w-5 h-5 text-black/60 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm text-black mb-1">Try Different Models</p>
                  <p className="text-xs text-black/50 leading-relaxed">Each model has different strengths - experiment to find what works best</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
