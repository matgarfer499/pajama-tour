import { createFileRoute } from "@tanstack/react-router";
import { Songs } from "@/features/songs/songs";

export const Route = createFileRoute("/_tabs/canciones")({ component: Songs });
