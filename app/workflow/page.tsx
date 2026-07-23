import type { Metadata } from "next";
import { WorkflowDemo } from "./WorkflowDemo";

export const metadata: Metadata = {
  title: "BookedOut — Detailing workflow",
  description:
    "Run the BookedOut detailing inquiry, availability, response, and owner notification workflow.",
};

export default function WorkflowPage() {
  return <WorkflowDemo />;
}
