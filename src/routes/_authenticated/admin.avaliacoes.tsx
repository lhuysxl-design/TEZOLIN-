import { createFileRoute } from "@tanstack/react-router";
import { AdminReviews } from "@/components/Reviews";

export const Route = createFileRoute("/_authenticated/admin/avaliacoes")({
  component: AdminReviews,
});
