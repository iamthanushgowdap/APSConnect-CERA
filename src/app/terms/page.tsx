import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
      <p className="text-muted-foreground">
        APS Connect is provided for authorized students, faculty, alumni, and administrators of
        APS (Academy of Professional Studies). Users are responsible for keeping their account
        credentials secure and using campus communication channels respectfully.
      </p>
      <Link href="/" className="text-primary underline">
        ← Back to home
      </Link>
    </div>
  );
}
