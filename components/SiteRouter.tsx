"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { NetflixSite } from "./sites/NetflixSite";
import { GoogleSite } from "./sites/GoogleSite";
import { AppleSite } from "./sites/AppleSite";
import { AmazonSite } from "./sites/AmazonSite";
import { MetaSite } from "./sites/MetaSite";
import { MobileTabBar } from "./shared/MobileTabBar";
import { AdobeSite } from "./sites/AdobeSite";
import { ClassicSite } from "./sites/ClassicSite";
import { SectionPages } from "./shared/SectionPages";
import { DesignBlocks } from "./studio/DesignBlocks";
import { EditBar } from "./studio/EditBar";

export function SiteRouter() {
  const { stage, company, page } = useApp();
  const visible = stage === "site";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={`site-${company}-${page === "home" ? "home" : "page"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          data-pf-site=""
        >
          <EditBar place="header" />
          <DesignBlocks place="top" />
          <div data-pf-root="">
          {page !== "home" && <SectionPages />}
          {page === "home" && company === "netflix" && <NetflixSite />}
          {page === "home" && company === "google" && <GoogleSite />}
          {page === "home" && company === "apple" && <AppleSite />}
          {page === "home" && company === "amazon" && <AmazonSite />}
          {page === "home" && company === "meta" && <MetaSite />}
          {page === "home" && company === "adobe" && <AdobeSite />}
          {page === "home" && (company === "classic" || !company) && <ClassicSite />}
          </div>
          <DesignBlocks place="bottom" />
          <EditBar place="footer" />
          {page === "home" && <MobileTabBar />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
