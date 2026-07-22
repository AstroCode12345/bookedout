import type { Metadata } from "next";
import { ServiceFlowMvpApp } from "./ServiceFlowMvpApp";

export const metadata: Metadata = {
  title: "ServiceFlow — Lead discovery MVP",
  description:
    "A click-through MVP for public-web lead discovery, qualification, and outreach drafting.",
};

export default function Home() {
  return <ServiceFlowMvpApp />;
}
