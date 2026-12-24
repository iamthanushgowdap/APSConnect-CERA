import Link from 'next/link';

export default function SupportPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 pt-24 pb-12 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Support</h1>
      <p className="text-muted-foreground">
        Need help signing in, updating your profile, or reporting an issue? Reach out to your
        department coordinator or submit a concern from your student dashboard.
      </p>
      <div className="flex gap-4">
        <Link href="/login" className="text-primary underline">
          Go to Login
        </Link>
        <Link href="/student/report-concern" className="text-primary underline">
          Report a Concern
        </Link>
      </div>
    </div>
  );
}
