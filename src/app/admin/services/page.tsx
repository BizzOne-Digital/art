"use client";

import { CollectionEditor } from "@/components/admin/CollectionEditor";
import type { Service } from "@/lib/types";

export default function AdminServicesPage() {
  return (
    <CollectionEditor<Service>
      title="Home Page Highlights"
      intro="The service cards shown on the home page."
      collection="services"
      itemLabel={(s) => s.title}
      newItem={() => ({
        id: `svc-${Date.now()}`,
        title: "New Service",
        description: "",
        image: "",
        icon: "dumbbell",
      })}
      fields={[
        { key: "title", label: "Title", type: "text" },
        { key: "description", label: "Description", type: "textarea" },
        { key: "image", label: "Image", type: "image", folder: "pages" },
        { key: "icon", label: "Icon name (e.g. dumbbell)", type: "text" },
      ]}
    />
  );
}
