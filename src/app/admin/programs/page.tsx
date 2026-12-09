"use client";

import { CollectionEditor } from "@/components/admin/CollectionEditor";
import type { TrainingProgram } from "@/lib/types";

export default function AdminProgramsPage() {
  return (
    <CollectionEditor<TrainingProgram>
      title="Training Programs"
      intro="The cards shown on the Training Programs page."
      collection="programs"
      itemLabel={(p) => p.title}
      newItem={() => ({
        id: `prog-${Date.now()}`,
        title: "New Program",
        description: "",
        image: "",
        level: "All Levels",
      })}
      fields={[
        { key: "title", label: "Title", type: "text" },
        { key: "level", label: "Level (e.g. Beginner)", type: "text" },
        { key: "description", label: "Description", type: "textarea" },
        { key: "image", label: "Image", type: "image", folder: "pages" },
      ]}
    />
  );
}
