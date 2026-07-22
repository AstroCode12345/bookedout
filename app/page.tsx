import type { Metadata } from "next";
import { ServiceFlowApp } from "./ServiceFlowApp";

export const metadata: Metadata = {
  title: "ServiceFlow — Local service command center",
  description:
    "A click-through prototype for lead response, scheduling, marketing, and local-service growth.",
};

export default function Home() {
  return <ServiceFlowApp />;
}
