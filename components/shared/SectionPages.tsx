"use client";

import { useApp } from "@/lib/AppContext";
import { GooglePages } from "@/components/pages/GooglePages";
import { AmazonPages } from "@/components/pages/AmazonPages";
import { MetaPages } from "@/components/pages/MetaPages";
import { ApplePages } from "@/components/pages/ApplePages";
import { NetflixPages } from "@/components/pages/NetflixPages";
import { AdobePages } from "@/components/pages/AdobePages";
import { ClassicPages } from "@/components/pages/ClassicPages";

/* Every company has its own About / Skills / Projects / Contact page set. */
export function SectionPages() {
  const { company } = useApp();
  if (company === "netflix") return <NetflixPages />;
  if (company === "google") return <GooglePages />;
  if (company === "amazon") return <AmazonPages />;
  if (company === "meta") return <MetaPages />;
  if (company === "apple") return <ApplePages />;
  if (company === "adobe") return <AdobePages />;
  return <ClassicPages />;
}
