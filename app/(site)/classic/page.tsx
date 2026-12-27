import type { Metadata } from "next";
import { HomeClient } from "@/components/home-client";

/* The previous comic-book library, kept at /classic. Not linked and not indexed. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function Classic() {
  return <HomeClient />;
}
