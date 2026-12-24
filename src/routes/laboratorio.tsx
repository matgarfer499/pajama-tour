import { createFileRoute } from "@tanstack/react-router";
import { Lab } from "@/features/lab/lab";

export const Route = createFileRoute("/laboratorio")({ component: Lab });
