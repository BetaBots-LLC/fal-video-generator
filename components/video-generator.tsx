// app/(site)/video/page.tsx
'use client';

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { videoJobSchema, type VideoJobInput } from "@/schemas/video";
import { fal } from "@fal-ai/client";

// shadcn/ui
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";

fal.config({ proxyUrl: "/api/fal/proxy" });

type QueueStatus = {
  status: 'IN_QUEUE' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  logs?: Array<{ message: string }>;
  request_id: string;
};

type VideoResponse = { data?: { video?: { url?: string } } };

const MODEL = "fal-ai/veo3/fast/image-to-video";

export default function VideoGeneratorPage() {
  const form = useForm({
    resolver: zodResolver(videoJobSchema),
    defaultValues: {
      prompt: "Slow cinematic push-in, gentle parallax, stable verticals, natural light.",
      durationSec: 8,
      withAudio: false,
      images: undefined,
    },
  });

  const [clips, setClips] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [overallMsg, setOverallMsg] = useState<string>("");
  const [perClipMsg, setPerClipMsg] = useState<Record<number, string>>({});
  const timers = useRef<Record<string, NodeJS.Timeout>>({});

  useEffect(() => {
    return () => Object.values(timers.current).forEach(clearTimeout);
  }, []);

  const submitJobs = async (values: VideoJobInput) => {
    setBusy(true);
    setError(null);
    setOverallMsg("Uploading images…");
    setClips([]);
    setPerClipMsg({});

    // 1) FileList -> File[]
    const files = Array.from(values.images ?? []);
    // 2) Upload all to fal storage
    const urls = await Promise.all(files.map(f => fal.storage.upload(f)));

    setOverallMsg("Submitting jobs…");
    // 3) Submit one job per image
    const submissions = await Promise.all(
      urls.map((url) =>
        fal.queue.submit(MODEL, {
          input: {
            image_url: url,
            prompt: values.prompt,
            duration: `${values.durationSec}s`,
            with_audio: values.withAudio,
          },
        })
      )
    );

    // 4) Prepare clip placeholders
    setClips(new Array(urls.length).fill(""));

    // 5) Poll each request until it completes
    submissions.forEach(({ request_id }, idx) => pollStatus(request_id, idx, urls.length));
    setOverallMsg("Generating clips…");
  };

  const pollStatus = async (id: string, idx: number, total: number) => {
    try {
      const status = await fal.queue.status(MODEL, { requestId: id, logs: true }) as QueueStatus;

      if (status.status === "COMPLETED") {
        const res = await fal.queue.result(MODEL, { requestId: id }) as VideoResponse;
        const url = res.data?.video?.url;
        if (!url) throw new Error("No video URL was returned");
        setClips(prev => {
          const next = [...prev];
          next[idx] = url;
          return next;
        });
        setPerClipMsg(prev => ({ ...prev, [idx]: "Done" }));
      } else if (status.status === "FAILED") {
        setPerClipMsg(prev => ({ ...prev, [idx]: "Failed" }));
        setError("One or more clips failed.");
      } else {
        const last = status.logs?.at(-1)?.message ?? "Processing…";
        setPerClipMsg(prev => ({ ...prev, [idx]: last }));
        timers.current[id] = setTimeout(() => pollStatus(id, idx, total), 4000);
      }
    } catch (e: any) {
      setError(e?.message ?? "Status check failed");
    }
  };

  const onSubmit = async (values: VideoJobInput) => {
    try {
      // clear any existing pollers
      Object.values(timers.current).forEach(clearTimeout);
      timers.current = {};
      await submitJobs(values);
    } catch (e: any) {
      setError(e?.message ?? "Submit failed");
      setBusy(false);
    }
  };

  const allDone = clips.length > 0 && clips.every(Boolean);

  const handleConcat = async () => {
    try {
      setBusy(true);
      setOverallMsg("Concatenating clips…");
      const res = await fetch("/api/concat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clips }),
      });
      if (!res.ok) throw new Error("Concat failed");
      // stream back final mp4
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "open-house.mp4";
      a.click();
      URL.revokeObjectURL(url);
      setOverallMsg("Concatenation complete");
    } catch (e: any) {
      setError(e?.message ?? "Concat failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Create Open House Reel</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="images"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Images (multiple)</FormLabel>
                    <FormControl>
                      <Input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={busy}
                        onChange={(e) => field.onChange(e.target.files)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="durationSec"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Clip duration (sec)</FormLabel>
                      <FormControl>
                        <Input type="number" min={3} max={12} disabled={busy} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="withAudio"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>With ambient audio</FormLabel>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} disabled={busy} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Animation Prompt</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Slow cinematic push-in, gentle parallax, natural light, straight verticals."
                        className="min-h-28"
                        disabled={busy}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex items-center gap-3">
                <Button type="submit" disabled={busy}>Generate Clips</Button>
                {busy && <Progress value={undefined} className="w-48" />} {/* indeterminate */}
              </div>
            </form>
          </Form>

          {/* Status */}
          {(error || overallMsg) && (
            <div className="mt-4">
              {error && <div className="rounded-md bg-red-50 p-3 text-red-700">{error}</div>}
              {overallMsg && !error && (
                <div className="rounded-md bg-blue-50 p-3 text-blue-700">{overallMsg}</div>
              )}
            </div>
          )}

          {/* Clips grid */}
          {clips.length > 0 && (
            <div className="mt-6 space-y-4">
              {clips.map((url, i) => (
                <Card key={i}>
                  <CardHeader>
                    <CardTitle className="text-base">Clip {i + 1}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {url ? (
                      <video controls className="w-full rounded-lg" src={url} />
                    ) : (
                      <div className="flex h-24 w-full items-center justify-between rounded-md border bg-muted px-4 text-sm">
                        <span>{perClipMsg[i] ?? "Queued…"}</span>
                        <Progress value={undefined} className="w-40" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Concat button */}
          {clips.length > 0 && clips.every(Boolean) && (
            <div className="mt-6">
              <Button onClick={handleConcat} className="w-full">Merge Clips Into One Video</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
