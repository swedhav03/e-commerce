// Supabase Configuration
// Replace these with your actual Supabase project URL and Anon Key
const SUPABASE_URL = 'https://yaupvujdmaskgyrdsmcq.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlhdXB2dWpkbWFza2d5cmRzbWNxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2Mjc0NDAsImV4cCI6MjA4NjIwMzQ0MH0.o-LqHbOVXqs6xcvkjsnTQ0OzdhIoxHAmEwhq6K7edeU';

if (typeof window !== 'undefined') {
    // Check if supabase-js is loaded from CDN
    if (typeof window.supabase !== 'undefined') {
        const { createClient } = window.supabase;
        window.supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('✅ Supabase initialized successfully');
    } else {
        console.warn('⚠️ Supabase library not found. Make sure the CDN script is included before this config.');
    }
}
