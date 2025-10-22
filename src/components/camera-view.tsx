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
import { Camera, FlipHorizontal, Video, VideoOff, Download, Loader2 } from "lucide-react";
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

type FilterPreset = {
  name: string;
  year: number;
  style: string;
  description: string;
};

const filters: FilterPreset[] = [
    { name: "Original", year: 2024, style: "none", description: "Clean, unfiltered, modern." },
    { name: "Kodak No. 1", year: 1888, style: "sepia(0.7) contrast(1.2) brightness(0.9) saturate(1.2) blur(0.2px)", description: "Heavy sepia, high contrast, and a slight blur for a true vintage feel." },
    { name: "Leica I", year: 1925, style: "grayscale(1) contrast(1.6) brightness(1.1)", description: "Sharp, high-contrast black and white, capturing the essence of early street photography." },
    { name: "Polaroid 95", year: 1948, style: "brightness(1.15) contrast(0.9) sepia(0.35) saturate(1.1) hue-rotate(-10deg)", description: "Washed-out highlights, soft contrast, and a distinct cool-blue tint in the shadows." },
    { name: "Nikon F", year: 1959, style: "saturate(1.4) contrast(1.15) brightness(1.05) sepia(0.1)", description: "Vivid, film-like saturation with crisp contrast, a hallmark of professional 35mm film." },
    { name: "Canon AE-1", year: 1976, style: "sepia(0.15) saturate(1.25) contrast(1.1) brightness(1.05) hue-rotate(-5deg)", description: "A gentle warm tone with rich colors, perfect for capturing that classic 70s vibe." },
    { name: "Lomo LC-A", year: 1984, style: "saturate(1.6) contrast(1.3) brightness(0.9) hue-rotate(-5deg)", description: "Super-saturated colors, high contrast, and vignetting for that iconic lo-fi look." },
    { name: "Fuji DL-Super", year: 1987, style: "contrast(1.15) brightness(1.0) saturate(1.3) hue-rotate(10deg)", description: "Cooler tones with a signature green-cyan tint, especially in the highlights." },
    { name: "Cine 90s", year: 1995, style: "contrast(1.2) saturate(1.1) sepia(0.1) brightness(0.95)", description: "Moody contrast and slightly desaturated warm tones, like a 90s cinematic film." },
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
    const fileName = `RetroCam_${activeFilter.name.toLowerCase()}_${Date.now()}.${extension}`;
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
          <div className="text-center">
            <CardTitle className="font-headline tracking-wider">{activeFilter.name} ({activeFilter.year})</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{activeFilter.description}</p>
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
            <div className="flex items-center gap-2">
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
            </div>
        </CardFooter>
      </Card>
    </TooltipProvider>
  );
}
