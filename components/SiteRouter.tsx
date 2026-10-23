"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { NetflixSite } from "./sites/NetflixSite";
import { GoogleSite } from "./sites/GoogleSite";
import { AppleSite } from "./sites/AppleSite";
import { AmazonSite } from "./sites/AmazonSite";
import { MetaSite } from "./sites/MetaSite";
import { ClassicSite } from "./sites/ClassicSite";

export function SiteRouter() {
  const { stage, company } = useApp();
  const visible = stage === "site";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={`site-${company}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
        >
          {company === "netflix" && <NetflixSite />}
          {company === "google" && <GoogleSite />}
          {company === "apple" && <AppleSite />}
          {company === "amazon" && <AmazonSite />}
          {company === "meta" && <MetaSite />}
          {(company === "classic" || !company) && <ClassicSite />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
