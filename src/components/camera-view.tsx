"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Camera, FlipHorizontal, Video, VideoOff, Download, Loader2, Upload, Code } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

type FilterPreset = {
  name: string;
  year: number;
  style: string;
  description:string;
};

const filters: FilterPreset[] = [
    { name: "Original", year: new Date().getFullYear(), style: "none", description: "Your modern camera's clean, unfiltered output." },
    // Early Film Era (1839 – 1990s)
    { name: "Daguerreotype", year: 1839, style: "sepia(1) contrast(1.4) brightness(0.8) grayscale(0.5)", description: "First photographic process. Metallic, high-contrast, and ghostly." },
    { name: "Kodak Box Camera", year: 1888, style: "sepia(0.6) contrast(1.2) brightness(0.9) saturate(1.1) blur(0.1px)", description: "First consumer camera. Soft focus, warm sepia, and classic grain." },
    { name: "Ur-Leica Prototype", year: 1913, style: "grayscale(1) contrast(1.5) brightness(1.1)", description: "Birth of 35mm. Sharp, high-contrast black and white for street photography." },
    { name: "Polaroid Model 95", year: 1948, style: "brightness(1.2) contrast(0.85) sepia(0.25) saturate(1.2) hue-rotate(-5deg)", description: "First instant camera. Faded highlights, soft colors, and a nostalgic feel." },
    { name: "Kodak Prototype Digital", year: 1975, style: "saturate(0.7) contrast(1.1) brightness(0.95) blur(0.5px)", description: "The first digital camera (0.01 MP). Muted colors and a soft, pixelated look." },
    // Digital Camera Revolution (1990s – 2000s)
    { name: "Kodak DCS 100", year: 1991, style: "saturate(1.2) contrast(1.1) brightness(1.05)", description: "First commercial DSLR (1.3 MP). Sharp, with slightly punchy, early digital colors." },
    { name: "Apple QuickTake 100", year: 1994, style: "saturate(0.8) contrast(0.9) brightness(1.1)", description: "Early consumer digital. Low saturation and a distinctly 'digital' softness." },
    { name: "Nikon D1", year: 1999, style: "saturate(1.1) contrast(1.2) brightness(1.0)", description: "Pro DSLR (2.7 MP). Crisp, clean, with professional color rendition for its time." },
    { name: "Sharp J-SH04", year: 2000, style: "saturate(0.6) contrast(1.3) brightness(0.9) blur(0.8px) hue-rotate(5deg)", description: "First camera phone (0.1 MP). Highly pixelated, low-fi, with color shifts." },
    { name: "Canon EOS 300D", year: 2003, style: "saturate(1.15) contrast(1.05) sepia(0.05)", description: "First affordable consumer DSLR. Warm, pleasing tones that became a hallmark." },
    // Smartphone Camera Revolution (2007 – 2015)
    { name: "iPhone (1st Gen)", year: 2007, style: "saturate(1.1) contrast(1.05) brightness(1.02)", description: "The start of the revolution (2 MP). Simple, surprisingly good color for its size." },
    { name: "Nokia 808 PureView", year: 2012, style: "saturate(1.2) contrast(1.1) filter(sharpen(0.1))", description: "Legendary 41MP sensor. Incredibly sharp and detailed with rich colors." },
    { name: "iPhone 6s", year: 2015, style: "saturate(1.05) contrast(1.02)", description: "12MP sensor and 4K video. Balanced, true-to-life colors that set a new standard." },
    // AI & Multi-Camera Era (2016 – 2025)
    { name: "Google Pixel", year: 2016, style: "contrast(1.1) saturate(1.15) brightness(1.05)", description: "AI-based HDR+. Punchy contrast, deep shadows, and vibrant colors." },
    { name: "iPhone X", year: 2017, style: "contrast(1.05) saturate(1.05)", description: "Portrait Mode. Natural-looking shots with subtle background blur simulation." },
    { name: "Huawei P20 Pro", year: 2018, style: "brightness(1.1) saturate(1.2) contrast(1.05)", description: "Night Mode. Bright, clear night shots with impressive color retention." },
    { name: "iPhone 12 Pro", year: 2020, style: "saturate(1.02) contrast(1.02)", description: "ProRAW. Flat, editable profile with maximum dynamic range for pro editing." },
    { name: "Pixel 6 Pro", year: 2021, style: "contrast(1.1) saturate(1.1)", description: "Tensor chip AI. Enhanced detail, accurate skin tones, and motion capture." },
    { name: "iPhone 15 Pro Max", year: 2023, style: "none", description: "48MP sensor and 5x zoom. Extremely sharp, natural, and versatile imaging." },
];


export default function CameraView() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const animationFrameRef = useRef<number>(0);

  const [facing, setFacing] = useState<"user" | "environment">("environment");
  const [activeFilter, setActiveFilter] = useState<FilterPreset>(filters[0]);
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [permissionError, setPermissionError] = useState(false);

  const { toast } = useToast();

  const cleanupStream = (stream: MediaStream | null) => {
    stream?.getTracks().forEach((track) => track.stop());
  };

  const startCamera = useCallback(async () => {
    setIsLoading(true);
    setPermissionError(false);
    if (videoRef.current?.srcObject) {
      cleanupStream(videoRef.current.srcObject as MediaStream);
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: true,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsLoading(false);
        };
      }
    } catch (e) {
      console.error("Camera permission denied or not available", e);
      setPermissionError(true);
      setIsLoading(false);
      toast({
        title: "Camera Error",
        description: "Could not access the camera. Please check permissions.",
        variant: "destructive",
      });
    }
  }, [facing, toast]);

  useEffect(() => {
    startCamera();
    return () => {
      if (videoRef.current?.srcObject) {
        cleanupStream(videoRef.current.srcObject as MediaStream);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [startCamera]);
  
  const downloadFile = (blob: Blob, fileType: "photo" | "video") => {
    const extension = fileType === "photo" ? "png" : "webm";
    const fileName = `RetroCam_${activeFilter.name.replace(/\s+/g, '-')}_${Date.now()}.${extension}`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
        title: `${fileType === 'photo' ? 'Photo' : 'Video'} Saved!`,
        description: `${fileName} has been downloaded.`,
    });
  }

  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    ctx.filter = activeFilter.style;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    canvas.toBlob((blob) => {
        if (blob) {
            downloadFile(blob, "photo");
        }
    }, "image/png");
  };

  const drawFilteredFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !isRecording) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        }
        ctx.filter = activeFilter.style;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    }
    animationFrameRef.current = requestAnimationFrame(drawFilteredFrame);
  }, [isRecording, activeFilter.style]);

  const startRecording = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setIsRecording(true);
    toast({ title: "Recording started", description: "Capturing your vintage moment." });

    const canvas = canvasRef.current;
    const stream = canvas.captureStream(30);
    const audioStream = (videoRef.current.srcObject as MediaStream)?.getAudioTracks();
    if (audioStream?.length > 0) {
        stream.addTrack(audioStream[0]);
    }
    
    mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: "video/webm; codecs=vp9" });
    
    const chunks: Blob[] = [];
    mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
            chunks.push(event.data);
        }
    };

    mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        downloadFile(blob, "video");
    };

    mediaRecorderRef.current.start();
    animationFrameRef.current = requestAnimationFrame(drawFilteredFrame);
  };
  
  useEffect(() => {
    if (isRecording) {
        animationFrameRef.current = requestAnimationFrame(drawFilteredFrame);
    } else {
        cancelAnimationFrame(animationFrameRef.current);
    }
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [isRecording, drawFilteredFrame]);


  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const handleFilterChange = (filterName: string) => {
    const newFilter = filters.find(f => f.name === filterName);
    if (newFilter) {
      setActiveFilter(newFilter);
    }
  };


  return (
    <TooltipProvider>
      <Card className="w-full overflow-hidden shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20">
        <CardContent className="p-0 relative aspect-video">
          <video
            ref={videoRef}
            className="w-full h-full object-cover transition-all duration-300"
            style={{ filter: activeFilter.style }}
            playsInline
            muted
            autoPlay
          />
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{
                backgroundImage: 'url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MDAiIGhlaWdodD0iNTAwIj48ZmlsdGVyIGlkPSJub2lzZSI+PGZlVHVyYnVsZW5jZSB0eXBlPSJmcmFjdGFsTm9pc2UiIGJhc2VGUmVxdWVuY3k9IjAuNiIgbnVtT2N0YXZlcz0iMyIgc3RpdGNoVGlsZXM9InN0aXRjaCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSI1MDAiIGhlaWdodD0iNTAwIiBmaWx0ZXI9InVybCgjam5vaXNlKSIgb3BhY2l0eT0iMC4xNSIvPjwvc3ZnPg==)',
                backgroundRepeat: 'repeat',
                animation: 'grain 0.5s steps(1) infinite',
                mixBlendMode: 'overlay'
            }}>
          </div>
          {isLoading && (
            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="mt-4 text-lg">Starting Camera...</p>
            </div>
          )}
          {permissionError && (
             <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center p-4 text-center">
              <Camera className="h-12 w-12 text-destructive" />
              <p className="mt-4 text-lg font-semibold">Camera Access Denied</p>
              <p className="text-muted-foreground">Please allow camera access in your browser settings to use RetroCam.</p>
              <Button onClick={startCamera} className="mt-4">Try Again</Button>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
          {isRecording && <div className="absolute top-4 left-4 h-4 w-4 rounded-full bg-red-500 animate-pulse"></div>}
        </CardContent>
        <CardHeader className="p-4 bg-card/50">
          <div className="text-center space-y-2">
            <CardTitle className="font-headline tracking-wider">{activeFilter.name} ({activeFilter.year})</CardTitle>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto">{activeFilter.description}</p>
            {activeFilter.style !== 'none' && (
              <div className="flex justify-center items-center gap-2 pt-2">
                <Code className="h-4 w-4 text-primary"/>
                <Badge variant="outline" className="font-code text-xs tracking-tighter">
                  filter: {activeFilter.style}
                </Badge>
              </div>
            )}
          </div>
        </CardHeader>
        <Separator />
        <CardFooter className="flex flex-col sm:flex-row items-center justify-between p-4 gap-4 bg-card/50">
            <div className="w-full sm:w-auto sm:flex-1">
              <Select onValueChange={handleFilterChange} defaultValue={activeFilter.name}>
                <SelectTrigger className="w-full font-headline tracking-wider">
                  <SelectValue placeholder="Select a camera style" />
                </SelectTrigger>
                <SelectContent>
                  {filters.map((f) => (
                    <SelectItem key={f.name} value={f.name}>
                      {f.name} ({f.year})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-center">
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" onClick={() => setFacing(f => (f === "user" ? "environment" : "user"))} disabled={isLoading || isRecording}>
                        <FlipHorizontal />
                        <span className="sr-only">Flip Camera</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent><p>Flip Camera</p></TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button size="icon" onClick={takePhoto} disabled={isLoading || isRecording} className="bg-accent hover:bg-accent/90">
                        <Camera />
                        <span className="sr-only">Take Photo</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent><p>Take Photo</p></TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant={isRecording ? "destructive" : "default"} size="icon" onClick={isRecording ? stopRecording : startRecording} disabled={isLoading}>
                        {isRecording ? <VideoOff /> : <Video />}
                        <span className="sr-only">{isRecording ? "Stop Recording" : "Start Recording"}</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent><p>{isRecording ? "Stop Recording" : "Start Recording"}</p></TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" disabled>
                        <Download />
                        <span className="sr-only">Download Media</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent><p>Download Media</p></TooltipContent>
            </Tooltip>
             <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" onClick={() => toast({ title: "Coming Soon!", description: "This feature is under development." })}>
                        <Upload />
                        <span className="sr-only">Import Media</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent><p>Import Media</p></TooltipContent>
            </Tooltip>
            </div>
        </CardFooter>
      </Card>
    </TooltipProvider>
  );
}
