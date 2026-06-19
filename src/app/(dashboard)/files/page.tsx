"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Upload, FileText, Image, Loader2, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBytes } from "@/lib/utils";
import { apiFetch } from "@/lib/api-client";
import { demoFiles } from "@/lib/demo-storage";
import { DemoBanner } from "@/components/demo-banner";
import type { FileRecord } from "@/types";

export default function FilesPage() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadFiles = () => {
    apiFetch<FileRecord[]>("/api/files")
      .then((api) => {
        const local = demoFiles.list();
        const ids = new Set(api.map((f) => f.id));
        setFiles([...api, ...local.filter((f) => !ids.has(f.id))]);
      })
      .catch(() => setFiles(demoFiles.list()))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFiles();
  }, []);

  const uploadFiles = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    setUploading(true);

    for (const file of Array.from(fileList)) {
      const reader = new FileReader();
      const dataUrl = await new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });

      const payload = {
        name: file.name,
        fileUrl: dataUrl,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
      };

      try {
        const saved = await apiFetch<FileRecord>("/api/files", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setFiles((f) => [saved, ...f.filter((x) => x.id !== saved.id)]);
      } catch {
        const local: FileRecord = {
          id: `local-${Date.now()}-${file.name}`,
          name: file.name,
          fileUrl: dataUrl,
          mimeType: file.type,
          size: file.size,
          aiSummary: `Demo: "${file.name}" uploaded. Connect MongoDB + OpenAI for real AI summaries.`,
          createdAt: new Date().toISOString(),
        };
        demoFiles.add(local);
        setFiles((f) => [local, ...f]);
      }
    }
    setUploading(false);
  };

  return (
    <div className="space-y-6">
      <DemoBanner />
      <Card
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          uploadFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer border-dashed transition-all ${
          dragActive ? "border-purple-500 bg-purple-500/10" : "border-white/20"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.txt,.md"
          onChange={(e) => uploadFiles(e.target.files)}
        />
        <CardContent className="flex flex-col items-center justify-center py-16">
          {uploading ? (
            <Loader2 className="h-12 w-12 animate-spin text-purple-400" />
          ) : (
            <Upload className="h-12 w-12 text-purple-400 mb-4" />
          )}
          <p className="text-lg font-medium text-white">
            {dragActive ? "Drop files here" : "Drag & drop or click to upload"}
          </p>
          <p className="mt-2 text-sm text-gray-500">PDF, images, text — AI summary after upload</p>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : files.length === 0 ? (
        <Card className="py-16 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-600 mb-4" />
          <p className="text-gray-500">No files yet — upload one above</p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((file, i) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <CardHeader className="flex flex-row items-center gap-3 pb-2">
                  {file.mimeType?.startsWith("image") ? (
                    <Image className="h-5 w-5 text-blue-400" />
                  ) : (
                    <FileText className="h-5 w-5 text-purple-400" />
                  )}
                  <CardTitle className="text-sm truncate">{file.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-gray-500 mb-3">{formatBytes(file.size)}</p>
                  {file.aiSummary && (
                    <div className="rounded-lg bg-purple-500/5 border border-purple-500/20 p-3">
                      <div className="flex items-center gap-1 text-xs text-purple-400 mb-1">
                        <Sparkles className="h-3 w-3" /> AI Summary
                      </div>
                      <p className="text-xs text-gray-400 line-clamp-4">{file.aiSummary}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
