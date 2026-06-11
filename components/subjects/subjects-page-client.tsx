"use client";

import { useEffect, useState } from "react";
import { FolderOpen, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SkeletonGrid } from "@/components/shared/loading-state";
import { useToast } from "@/components/shared/toast-provider";
import { SubjectCard } from "@/components/subjects/subject-card";
import { getErrorMessage } from "@/lib/api/client";
import { createSubject, deleteSubject, getSubjects, updateSubject } from "@/lib/api/subjects";
import type { Subject } from "@/lib/api/types";
import { pageTransition, staggerContainer } from "@/lib/animations";

const defaultColors = ["#4f46e5", "#0284c7", "#059669", "#d97706", "#be123c", "#7c3aed"];

export function SubjectsPageClient() {
  const { toast } = useToast();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Subject | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(defaultColors[0]);

  async function loadSubjects() {
    setLoading(true);
    setError(null);

    try {
      setSubjects(await getSubjects());
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadSubjects();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  function startEdit(subject: Subject) {
    setEditing(subject);
    setName(subject.name);
    setDescription(subject.description ?? "");
    setColor(subject.color ?? defaultColors[0]);
  }

  function resetForm() {
    setEditing(null);
    setName("");
    setDescription("");
    setColor(defaultColors[0]);
  }

  async function handleSubmit() {
    if (!name.trim()) {
      toast({ title: "Subject name is required", type: "warning" });
      return;
    }

    try {
      if (editing) {
        await updateSubject(editing.id, { name, description, color });
        toast({ title: "Subject updated", type: "success" });
      } else {
        await createSubject({ name, description, color });
        toast({ title: "Subject created", type: "success" });
      }
      resetForm();
      await loadSubjects();
    } catch (caughtError) {
      toast({ title: "Subject save failed", description: getErrorMessage(caughtError), type: "error" });
    }
  }

  async function handleDelete() {
    if (!pendingDelete) {
      return;
    }

    try {
      await deleteSubject(pendingDelete.id);
      toast({ title: "Subject deleted", type: "success" });
      setPendingDelete(null);
      await loadSubjects();
    } catch (caughtError) {
      toast({ title: "Delete failed", description: getErrorMessage(caughtError), type: "error" });
    }
  }

  return (
    <motion.div {...pageTransition} className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold text-zinc-950">{editing ? "Edit subject" : "Create subject"}</h1>
        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="text-sm font-bold text-zinc-800">Name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-zinc-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
              placeholder="Biology"
            />
          </label>
          <label className="block">
            <span className="text-sm font-bold text-zinc-800">Description</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="mt-2 w-full rounded-lg border border-zinc-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/25"
              placeholder="Class notes, reviewers, and quizzes..."
            />
          </label>
          <div>
            <span className="text-sm font-bold text-zinc-800">Color</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {defaultColors.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setColor(value)}
                  className="size-9 rounded-full border-2"
                  style={{ backgroundColor: value, borderColor: color === value ? "#18181b" : "transparent" }}
                  aria-label={`Choose ${value}`}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSubmit}>
              <Plus aria-hidden="true" />
              {editing ? "Save subject" : "Create subject"}
            </Button>
            {editing ? (
              <Button variant="secondary" onClick={resetForm}>
                Cancel
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-2xl font-bold text-zinc-950">Subjects</h2>
          <p className="mt-1 text-sm text-zinc-600">Organize documents and generated study assets by class or topic.</p>
        </div>
        {error ? <ErrorState description={error} onRetry={loadSubjects} /> : null}
        {loading ? (
          <SkeletonGrid />
        ) : subjects.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No subjects yet"
            description="Create folders for classes, exams, or topics."
          />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="grid gap-4 md:grid-cols-2"
          >
            {subjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                onEdit={startEdit}
                onDelete={setPendingDelete}
              />
            ))}
          </motion.div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete subject?"
        description="Documents assigned to this subject will remain, but the folder will be removed."
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleDelete}
      />
    </motion.div>
  );
}
