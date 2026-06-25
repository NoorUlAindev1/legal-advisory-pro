/* ============================================================
   Supabase integration for Legal Advisory Pro
   ============================================================ */

'use strict';

const SUPABASE_URL = 'https://imlzkagqoqhjrhncmcyr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImltbHprYWdxb3FoanJobmNtY3lyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzOTUyMzIsImV4cCI6MjA5Nzk3MTIzMn0.80yUcXdxymwXHqOtdrvd3MuM8ufx7fLw3ShRamLE2P8';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function apiFetch(path) {
    const match = path.match(/^tables\/([^?]+)(?:\?limit=(\d+))?/);
    if (!match) throw new Error(`Invalid API fetch path: ${path}`);

    const table = match[1];
    const limit = match[2] ? parseInt(match[2], 10) : 500;

    const { data, error } = await supabaseClient
        .from(table)
        .select('*')
        .limit(limit);

    if (error) throw error;
    return { data };
}

async function apiPost(table, data) {
    const { data: result, error } = await supabaseClient
        .from(table)
        .insert([data])
        .select();

    if (error) throw error;
    return result;
}

async function apiPut(table, id, data) {
    const { data: result, error } = await supabaseClient
        .from(table)
        .update(data)
        .eq('id', id)
        .select();

    if (error) throw error;
    return result;
}

async function apiDelete(table, id) {
    const { data, error } = await supabaseClient
        .from(table)
        .delete()
        .eq('id', id)
        .select();

    if (error) throw error;
    return data;
}
