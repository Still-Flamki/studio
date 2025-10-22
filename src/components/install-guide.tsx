"use client";

import { useState, useEffect } from "react";
import { Smartphone, Share, MoreVertical } from "lucide-react";

const Step = ({ icon, text }: { icon: React.ReactNode, text: string }) => (
    <div className="flex items-start gap-4">
        <div className="flex-shrink-0 text-accent">{icon}</div>
        <p className="text-foreground">{text}</p>
    </div>
);

export default function InstallGuide() {
    const [os, setOs] = useState<"iOS" | "Android" | "Other">("Other");

    useEffect(() => {
        const userAgent = window.navigator.userAgent;
        if (/iPad|iPhone|iPod/.test(userAgent)) {
            setOs("iOS");
        } else if (/Android/.test(userAgent)) {
            setOs("Android");
        }
    }, []);

    if (os === "iOS") {
        return (
            <div className="space-y-4">
                <h3 className="font-semibold text-lg">For iPhone & iPad:</h3>
                <Step icon={<Share className="h-5 w-5"/>} text="Tap the 'Share' button in Safari's bottom toolbar." />
                <Step icon={<Smartphone className="h-5 w-5"/>} text="Scroll down and tap 'Add to Home Screen'." />
                <Step icon={<div className="h-5 w-5 font-bold text-center">A</div>} text="Confirm by tapping 'Add' in the top right corner." />
            </div>
        );
    }

    if (os === "Android") {
        return (
             <div className="space-y-4">
                <h3 className="font-semibold text-lg">For Android:</h3>
                 <Step icon={<MoreVertical className="h-5 w-5"/>} text="Tap the three dots in the top right corner of Chrome." />
                 <Step icon={<Smartphone className="h-5 w-5"/>} text="Tap 'Install app' or 'Add to Home screen'." />
                 <Step icon={<div className="h-5 w-5 font-bold text-center">A</div>} text="Follow the on-screen instructions to install." />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="font-semibold text-lg">For Desktop:</h3>
            <p className="text-muted-foreground">
                In most browsers like Chrome or Edge, look for an install icon in the address bar (usually on the right side) to add this app to your desktop.
            </p>
        </div>
    );
}
