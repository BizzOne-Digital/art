"use client";

import { CollectionEditor } from "@/components/admin/CollectionEditor";
import type { Testimonial } from "@/lib/types";

export default function AdminTestimonialsPage() {
  return (
    <CollectionEditor<Testimonial>
      title="Testimonials"
      intro="The customer stories shown on the Testimonials page."
      collection="testimonials"
      itemLabel={(t) => t.name}
      newItem={() => ({
        id: `testimonial-${Date.now()}`,
        name: "New Customer",
        role: "",
        quote: "",
        image: "",
      })}
      fields={[
        { key: "name", label: "Name", type: "text" },
        { key: "role", label: "Role / label (e.g. App User)", type: "text" },
        { key: "quote", label: "Quote", type: "textarea" },
        { key: "image", label: "Photo", type: "image", folder: "misc" },
      ]}
    />
  );
}
