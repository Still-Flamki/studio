import CameraView from "@/components/camera-view";
import { Button } from "@/components/ui/button";
import { Info } from "lucide-react";
import Link from "next/link";

export default function AppPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-4 sm:mb-6">
          <h1 className="text-4xl sm:text-5xl font-headline font-bold text-foreground tracking-wider">
            RetroCam
          </h1>
          <Button variant="ghost" size="icon" asChild>
            <Link href="/install" aria-label="How to install">
              <Info className="h-6 w-6 text-primary" />
            </Link>
          </Button>
        </header>
        <CameraView />
        <footer className="text-center mt-6 text-sm text-muted-foreground">
          <p>Shoot like it’s 1999.</p>
          <p className="text-xs opacity-75">&copy; {new Date().getFullYear()} RetroCam. All Rights Reserved.</p>
        </footer>
      </div>
    </main>
  );
}
