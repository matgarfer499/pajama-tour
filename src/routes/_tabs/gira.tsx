import { createFileRoute } from "@tanstack/react-router";
import { Tour } from "@/features/tour/tour";

export const Route = createFileRoute("/_tabs/gira")({ component: Tour });
