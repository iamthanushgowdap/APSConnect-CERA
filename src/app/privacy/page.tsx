import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
      <p className="text-muted-foreground">
        APS Connect stores account, academic, and portal activity data securely using Supabase
        with row-level security enabled across all tables. Passwords are managed exclusively by
        Supabase Auth and are never stored in plaintext.
      </p>
      <p className="text-muted-foreground">
        Assistant queries in CERA fetch read-only academic information from college-managed
        Google Sheets. For data access or deletion requests, please contact your institution
        administrator.
      </p>
      <Link href="/" className="text-primary underline">
        ← Back to home
      </Link>
    </div>
  );
}
