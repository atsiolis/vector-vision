import OpenAI from 'openai';
import { createClient } from "@supabase/supabase-js";

/** OpenAI config */
const openAiKey = import.meta.env.VITE_OPENAI_API_KEY; // Changed from process.env
if (!openAiKey) throw new Error("OpenAI API key is missing or invalid.");

export const openai = new OpenAI({
  apiKey: openAiKey,
  dangerouslyAllowBrowser: true
});

/** Supabase config */
const privateKey = import.meta.env.VITE_SUPABASE_API_KEY; // Changed from process.env
if (!privateKey) throw new Error(`Expected env var VITE_SUPABASE_API_KEY`);

const url = import.meta.env.VITE_SUPABASE_URL; // Changed from process.env
if (!url) throw new Error(`Expected env var VITE_SUPABASE_URL`);

export const supabase = createClient(url, privateKey);