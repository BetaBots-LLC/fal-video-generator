import VideoGenerator from '@/components/video-generator';
import { Button } from '@/components/ui/button';
import { Plus, MessageSquare, Sparkles } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center gap-2 px-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-semibold">AI Video Creator</h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm">
              <MessageSquare className="mr-2 h-4 w-4" />
              New Chat
            </Button>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Create Video
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2">Transform Your Images</h2>
            <p className="text-lg text-muted-foreground">
              Create stunning real estate videos using AI technology
            </p>
          </div>
          
          <VideoGenerator />
        </div>
      </main>
    </div>
  );
}
