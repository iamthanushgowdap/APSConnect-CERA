import { redirect } from 'next/navigation';

export default function ZoomMeetingsRedirect() {
  redirect('/google-meetings' as any);
}
