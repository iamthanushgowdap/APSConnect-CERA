"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  LifeBuoy,
  Send,
  CheckCircle2,
  Mail,
  ArrowLeft,
  MessageSquareWarning,
  Loader2,
} from "lucide-react";

const CATEGORIES = [
  "Login / Account Issue",
  "Maintenance Inquiry",
  "Profile / USN Update",
  "Academic / Portal Bug",
  "CERA AI Issue",
  "General Support",
];

export default function SupportPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [role, setRole] = useState("visitor");
  const [category, setCategory] = useState("General Support");
  const [message, setMessage] = useState("");
  const [contactEmail, setContactEmail] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.displayName || "");
      setContact((prev) => prev || user.email || user.usn || "");
      if (user.role) {
        setRole(user.role.toLowerCase());
      }
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    const loadContact = async () => {
      try {
        const { data } = await supabase
          .from("site_settings")
          .select("contactemail")
          .limit(1)
          .maybeSingle();
        if (active && data?.contactemail) {
          setContactEmail(data.contactemail);
        }
      } catch {
        // Optional info
      }
    };
    void loadContact();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      const res = await fetch("/api/support", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name,
          contact,
          category,
          message,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Failed to send support request.");
      }

      setSubmittedId(data?.id || "submitted");
      setMessage("");
      toast({
        title: "Support Request Sent",
        description: "Our college admin team has received your message.",
      });
    } catch (error: any) {
      toast({
        title: "Could Not Submit",
        description: error?.message || "Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 pt-24 pb-14 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <LifeBuoy className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Support
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Available for students, faculty, alumni, and visitors — even during maintenance.
            </p>
          </div>
        </div>

        <Button variant="outline" size="sm" asChild className="w-full sm:w-auto">
          <Link href={user ? "/" : "/login"}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {user ? "Campus Home" : "Go to Login"}
          </Link>
        </Button>
      </div>

      <Card className="rounded-2xl shadow-lg border-border/80">
        <CardHeader className="space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">Contact College Support</CardTitle>
            <Badge variant="secondary" className="text-xs font-medium">
              Always Online
            </Badge>
          </div>
          <CardDescription>
            Submit an issue directly to the Admin team. We&apos;ll follow up using your email or USN.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {submittedId ? (
            <div className="py-8 text-center space-y-4">
              <div className="mx-auto h-12 w-12 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-semibold">Request Received</h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Thank you! Your message has been sent to the admin team and they have been notified.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2">
                <Button type="button" onClick={() => setSubmittedId(null)}>
                  Send Another Message
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/">Back to Campus Home</Link>
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="support-name">Full Name</Label>
                  <Input
                    id="support-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="support-contact">Email or USN</Label>
                  <Input
                    id="support-contact"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="name@example.com or 1AP23CS001"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="support-role">I am a</Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger id="support-role">
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="faculty">Faculty</SelectItem>
                      <SelectItem value="alumni">Alumni</SelectItem>
                      <SelectItem value="visitor">Visitor / Parent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="support-category">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id="support-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="support-message">Message</Label>
                  <span className="text-xs text-muted-foreground">
                    {message.length}/2000
                  </span>
                </div>
                <Textarea
                  id="support-message"
                  rows={5}
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe the issue you're facing (minimum 15 characters)..."
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto"
              >
                {submitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                {submitting ? "Sending..." : "Submit Support Request"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl border border-border/70 bg-muted/40 p-4 flex items-start gap-3">
          <MessageSquareWarning className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-foreground">Student Concern Form</p>
            <p className="text-xs text-muted-foreground">
              Want to report directly to a specific faculty member?{" "}
              <Link href="/student/report-concern" className="text-primary underline underline-offset-2">
                Open Report a Concern
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-border/70 bg-muted/40 p-4 flex items-start gap-3">
          <Mail className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1 min-w-0">
            <p className="font-medium text-foreground">Email Support</p>
            <p className="text-xs text-muted-foreground break-all">
              {contactEmail ? (
                <a href={`mailto:${contactEmail}`} className="text-primary underline underline-offset-2">
                  {contactEmail}
                </a>
              ) : (
                "Use the form above to reach the college admin team directly."
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
