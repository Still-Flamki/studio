import InstallGuide from "@/components/install-guide";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function InstallPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl mx-auto">
        <header className="relative flex justify-center items-center mb-6">
          <Button variant="ghost" size="icon" className="absolute left-0" asChild>
            <Link href="/" aria-label="Back to camera">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="text-3xl font-headline font-bold text-foreground">
            Install RetroCam
          </h1>
        </header>
        
        <Card className="shadow-lg bg-card/80 backdrop-blur-sm border-primary/20">
          <CardHeader>
            <CardTitle>Add to Home Screen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              For a better experience, you can install RetroCam on your device. 
              It will work like a native app and will be available offline.
            </p>
            <InstallGuide />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
