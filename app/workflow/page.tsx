import type { Metadata } from "next";
import { WorkflowDemo } from "./WorkflowDemo";

export const metadata: Metadata = {
  title: "BookedOut — Detailing workflow",
  description:
    "Run the BookedOut detailing inquiry, availability, response, and owner notification workflow.",
};

export default async function WorkflowPage({
  searchParams,
}: {
  searchParams: Promise<{
    connected?: string;
    google_error?: string;
  }>;
}) {
  const params = await searchParams;
  let connectionNotice = "";
  if (params.connected === "gmail") {
    connectionNotice = "Gmail connected successfully.";
  } else if (params.connected === "calendar") {
    connectionNotice = "Google Calendar connected successfully.";
  } else if (params.google_error) {
    connectionNotice = `Google connection failed: ${params.google_error.slice(0, 160)}`;
  }

  return <WorkflowDemo initialConnectionNotice={connectionNotice} />;
}
