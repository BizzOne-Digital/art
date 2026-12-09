"use client";

import { CollectionEditor } from "@/components/admin/CollectionEditor";
import type { PricingPlan } from "@/lib/types";

export default function AdminPricingPage() {
  return (
    <CollectionEditor<PricingPlan>
      title="Pricing Plans"
      intro="The packages shown on the Pricing page and used at checkout. The price must contain a dollar amount, for example $99. Order here is the order on the site."
      collection="pricing"
      itemLabel={(p) => `${p.name} ${p.price}`}
      newItem={() => ({
        id: `plan-${Date.now()}`,
        name: "New Package",
        price: "$0",
        period: "",
        description: "",
        features: [],
        highlighted: false,
      })}
      fields={[
        { key: "name", label: "Package name", type: "text" },
        { key: "price", label: "Price (e.g. $99)", type: "text" },
        { key: "period", label: "Period (e.g. /month, or leave empty)", type: "text" },
        { key: "description", label: "Short description", type: "textarea" },
        { key: "features", label: "What is included", type: "lines", hint: "One feature per line." },
        { key: "highlighted", label: "Highlight this package as the best choice", type: "checkbox" },
      ]}
    />
  );
}
