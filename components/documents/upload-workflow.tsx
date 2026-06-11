"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FileUp, Loader2, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { useToast } from "@/components/shared/toast-provider";
import { getErrorMessage } from "@/lib/api/client";
import { processDocument, uploadDocument } from "@/lib/api/documents";
import { getSubjects } from "@/lib/api/subjects";
import { getUsageLimits } from "@/lib/api/usage";
import type { Subject, UsageLimits } from "@/lib/api/types";
import { pageTransition } from "@/lib/animations";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";

const allowedExtensions = [".pdf", ".pptx", ".docx", ".txt"];

export function UploadWorkflow() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [limits, setLimits] = useState<UsageLimits | null>(null);
  const [subjectId, setSubjectId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "processing" | "success">("idle");

  useEffect(() => {
    async function loadMeta() {
      try {
        const [subjectData, limitData] = await Promise.all([getSubjects(), getUsageLimits()]);
        setSubjects(subjectData);
        setLimits(limitData);
      } catch (caughtError) {
        setError(getErrorMessage(caughtError));
      }
    }

    const timeout = window.setTimeout(() => {
      void loadMeta();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const maxFileSize = useMemo(() => (limits?.limits.maxFileSizeMb ?? 10) * 1024 * 1024, [limits]);

  function validateFile(nextFile: File) {
    const name = nextFile.name.toLowerCase();
    const validExtension = allowedExtensions.some((extension) => name.endsWith(extension));

    if (!validExtension) {
      return "Unsupported file type. Upload PDF, PPTX, DOCX, or TXT files.";
    }

    if (nextFile.size <= 0) {
      return "This file is empty.";
    }

    if (nextFile.size > maxFileSize) {
      return `Your current plan supports files up to ${limits?.limits.maxFileSizeMb ?? 10}MB.`;
    }

    return null;
  }

  function setSelectedFile(nextFile: File) {
    const validationError = validateFile(nextFile);
    setError(validationError);
    setFile(validationError ? null : nextFile);
  }

  async function handleUpload() {
    if (!file) {
      setError("Choose a file first.");
      return;
    }

    try {
      setError(null);
      setStatus("uploading");
      const document = await uploadDocument(file, subjectId || undefined);
      toast({ title: "Upload successful", description: "Processing your material now.", type: "success" });
      setStatus("processing");
      const processedDocument = await processDocument(document.id);
      toast({ title: "Document processed", description: "You can generate study tools now.", type: "success" });
      setStatus("success");
      router.push(`/dashboard/documents/${processedDocument.id}`);
    } catch (caughtError) {
      const message = getErrorMessage(caughtError);
      setError(message);
      toast({ title: "Upload failed", description: message, type: "error" });
      setStatus("idle");
    }
  }

  const busy = status === "uploading" || status === "processing";

  return (
    <motion.div {...pageTransition} className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-indigo-600">Upload material</p>
        <h1 className="mt-2 text-3xl font-bold text-zinc-950">Turn class files into study tools.</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
          Upload a PDF, PowerPoint, Word document, TXT file, or notes. ReviewlyAI will process it and prepare it for AI generation.
        </p>
      </section>

      {error ? <ErrorState description={error} /> : null}

      <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <label className="block">
          <span className="text-sm font-bold text-zinc-800">Subject</span>
          <select
            value={subjectId}
            onChange={(event) => setSubjectId(event.target.value)}
            className="mt-2 h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-950 shadow-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
          >
            <option value="">No subject</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </label>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const nextFile = event.dataTransfer.files.item(0);

            if (nextFile) {
              setSelectedFile(nextFile);
            }
          }}
          className={cn(
            "mt-5 flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition",
            dragging
              ? "border-indigo-400 bg-indigo-50"
              : "border-zinc-300 bg-zinc-50 hover:border-zinc-400 hover:bg-white"
          )}
          onClick={() => inputRef.current?.click()}
        >
          <motion.div
            animate={{ y: dragging ? -6 : 0, scale: dragging ? 1.05 : 1 }}
            className="flex size-16 items-center justify-center rounded-2xl bg-zinc-950 text-white shadow-soft"
          >
            <UploadCloud className="size-7" aria-hidden="true" />
          </motion.div>
          <h2 className="mt-5 text-xl font-bold text-zinc-950">Drop your study material here</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-zinc-600">
            Supported: PDF, PPTX, DOCX, TXT. Max file size: {limits?.limits.maxFileSizeMb ?? 10}MB.
          </p>
          <Button type="button" className="mt-5">
            Browse files
          </Button>
          <input
            ref={inputRef}
            type="file"
            className="sr-only"
            accept=".pdf,.pptx,.docx,.txt"
            onChange={(event) => {
              const nextFile = event.target.files?.[0];

              if (nextFile) {
                setSelectedFile(nextFile);
              }
            }}
          />
        </div>

        {file ? (
          <div className="mt-5 rounded-lg border border-zinc-200 bg-white p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                  <FileUp className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-bold text-zinc-950">{file.name}</p>
                  <p className="text-sm text-zinc-500">{formatBytes(file.size)}</p>
                </div>
              </div>
              <Button type="button" variant="ghost" onClick={() => setFile(null)} disabled={busy}>
                <Trash2 aria-hidden="true" />
                Remove
              </Button>
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-zinc-500">
            {status === "processing"
              ? "Extracting text and creating chunks..."
              : status === "uploading"
                ? "Uploading file metadata and storage copy..."
                : "Ready when your file is selected."}
          </p>
          <Button type="button" size="lg" onClick={handleUpload} disabled={!file || busy}>
            {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : <UploadCloud aria-hidden="true" />}
            {status === "processing" ? "Processing" : status === "uploading" ? "Uploading" : "Upload and process"}
          </Button>
        </div>
      </section>
    </motion.div>
  );
}
