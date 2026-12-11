import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import type { CoursePath, Me } from "./types";

export const useMe = () => useQuery({ queryKey: ["me"], queryFn: () => api<Me>("/me") });
export const usePath = () => useQuery({ queryKey: ["path"], queryFn: () => api<CoursePath>("/course/path") });