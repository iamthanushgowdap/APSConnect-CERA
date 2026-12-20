"use client";

import { useParams } from "next/navigation";
import { ClubChatWorkspace } from "@/components/clubs/club-chat-workspace";

export default function GroupChatPage() {
  const params = useParams();
  const groupId = (params as Record<string, string | string[]> | null)?.groupId;
  const resolvedGroupId = Array.isArray(groupId) ? groupId[0] : groupId;

  return <ClubChatWorkspace initialGroupId={resolvedGroupId} />;
}
