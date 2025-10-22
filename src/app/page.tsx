import Link from 'next/link';

export default function Home() {
  return (
    <div className="h-screen flex flex-col justify-center items-center bg-gradient-to-b from-black via-gray-900 to-gray-950 text-white text-center p-4">
      <h1 className="text-5xl md:text-7xl font-headline tracking-wide font-bold">RETROCAM</h1>
      <p className="mt-4 text-gray-400 text-lg md:text-xl">Turn your camera into a vintage film experience.</p>
      <div className="mt-8 space-x-4">
        <Link href="/app" className="bg-white text-black px-6 py-3 rounded-full font-bold hover:bg-opacity-80 transition-colors">
          Use on Web
        </Link>
        <Link href="/install" className="border px-6 py-3 rounded-full font-bold hover:bg-white hover:text-black transition-colors">
          Download App
        </Link>
      </div>
       <footer className="absolute bottom-4 text-center mt-6 text-sm text-muted-foreground">
          <p>Shoot like it’s 1999.</p>
          <p className="text-xs opacity-75">&copy; {new Date().getFullYear()} RetroCam. All Rights Reserved.</p>
        </footer>
    </div>
  );
}
