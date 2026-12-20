"use client";

import { useForm } from "react-hook-form";
import Link from "next/link";
import { useState, useEffect } from "react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from '@/components/ui/password-input';
import { useToast } from "@/hooks/use-toast";
import { useAuth, User } from "@/components/auth-provider";
import { ShootingStars } from "@/components/ui/shooting-stars";

type LoginFormValues = {
  email: string;
  password: string;
};

export default function LoginPage() {
  const { toast } = useToast();
  const { signIn, user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  // Redirect already logged-in users directly to their dashboard
  useEffect(() => {
    if (!authLoading && user) {
      const targetRoute =
        user.role === "admin"
          ? "/admin"
          : user.role === "faculty"
            ? "/faculty"
            : user.role === "alumni"
              ? "/alumni"
              : "/student";
      window.location.replace(targetRoute);
    }
  }, [authLoading, user]);

  const form = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: LoginFormValues) {
    const identifier = data.email.trim();
    const password = data.password;

    if (!identifier) {
      form.setError("email", {
        type: "manual",
        message: "Please enter your email address or USN.",
      });
      return;
    }

    if (identifier.includes("@")) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(identifier)) {
        form.setError("email", {
          type: "manual",
          message: "Please enter a valid email address.",
        });
        return;
      }
    }

    if (!password) {
      form.setError("password", {
        type: "manual",
        message: "Please enter your password.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const loggedInUser: User = await signIn({
        username: identifier,
        password,
      });

      let targetRoute = "/student";
      if (loggedInUser.role === "admin") {
        targetRoute = "/admin";
      } else if (loggedInUser.role === "faculty") {
        targetRoute = "/faculty";
      } else if (loggedInUser.role === "alumni") {
        targetRoute = "/alumni";
      }

      toast({
        title: "Login Successful",
        description: `Welcome back${loggedInUser.displayName ? `, ${loggedInUser.displayName}` : ''}!`,
        duration: 2500,
      });

      // Full navigation ensures fresh @supabase/ssr cookies are sent to middleware
      window.location.assign(targetRoute);
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error?.message || "Invalid credentials or an unexpected error occurred. Please try again.",
        variant: "destructive",
        duration: 4000,
      });
      setIsLoading(false);
    }
  }

  return (
    <>
      <ShootingStars />
      <div
        className="container mx-auto px-4 py-8 pt-28 pb-32 min-h-screen"
        style={{ backgroundColor: 'hsl(var(--background))', fontFamily: "'Poppins', sans-serif" }}
      >
        <div className="flex justify-center">
          <div
            className="background relative"
            style={{
              width: '100%',
              maxWidth: '360px',
              margin: '0 auto',
            }}
          >
            <div
              className="shape"
              style={{
                height: '120px',
                width: '120px',
                position: 'absolute',
                borderRadius: '50%',
                background: 'linear-gradient(#1845ad, #23a2f6)',
                left: '-40px',
                top: '-40px',
                pointerEvents: 'none',
              }}
            />
            <div
              className="shape"
              style={{
                height: '120px',
                width: '120px',
                position: 'absolute',
                borderRadius: '50%',
                background: 'linear-gradient(to right, #ff512f, #f09819)',
                right: '-30px',
                bottom: '-40px',
                pointerEvents: 'none',
              }}
            />

            <form
              onSubmit={form.handleSubmit(onSubmit)}
              style={{
                width: '100%',
                minHeight: '440px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                position: 'relative',
                borderRadius: '10px',
                backdropFilter: 'blur(15px)',
                border: '1px solid rgba(255,255,255,0.2)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                padding: '35px 30px',
                color: 'hsl(var(--foreground))',
                fontFamily: "'Poppins', sans-serif",
                zIndex: 10,
              }}
            >
              <h3
                style={{
                  fontSize: '30px',
                  fontWeight: '600',
                  lineHeight: '38px',
                  textAlign: 'center',
                  marginBottom: '24px',
                }}
              >
                Login Here
              </h3>

              <Form {...form}>
                <div style={{ marginTop: '16px' }}>
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel
                          style={{
                            display: 'block',
                            fontSize: '15px',
                            fontWeight: '500',
                            color: 'hsl(var(--foreground))',
                            marginBottom: '8px',
                          }}
                        >
                          Email or USN
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="text"
                            autoComplete="username"
                            placeholder="Email address or USN"
                            style={{
                              display: 'block',
                              height: '48px',
                              width: '100%',
                              backgroundColor: 'rgba(255,255,255,0.1)',
                              borderRadius: '4px',
                              padding: '0 12px',
                              fontSize: '14px',
                              color: 'hsl(var(--foreground))',
                              border: '1px solid rgba(255,255,255,0.3)',
                              outline: 'none',
                            }}
                            suppressHydrationWarning
                          />
                        </FormControl>
                        <FormMessage style={{ color: '#ff6b6b', fontSize: '12px', marginTop: '4px' }} />
                      </FormItem>
                    )}
                  />
                </div>

                <div style={{ marginTop: '20px' }}>
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel
                          style={{
                            display: 'block',
                            fontSize: '15px',
                            fontWeight: '500',
                            color: 'hsl(var(--foreground))',
                            marginBottom: '8px',
                          }}
                        >
                          Password
                        </FormLabel>
                        <FormControl>
                          <PasswordInput
                            {...field}
                            autoComplete="current-password"
                            placeholder="Password"
                            style={{
                              display: 'block',
                              height: '48px',
                              width: '100%',
                              backgroundColor: 'rgba(255,255,255,0.1)',
                              borderRadius: '4px',
                              padding: '0 12px',
                              fontSize: '14px',
                              color: 'hsl(var(--foreground))',
                              border: '1px solid rgba(255,255,255,0.3)',
                              outline: 'none',
                            }}
                            suppressHydrationWarning
                          />
                        </FormControl>
                        <FormMessage style={{ color: '#ff6b6b', fontSize: '12px', marginTop: '4px' }} />
                      </FormItem>
                    )}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    marginTop: '32px',
                    width: '100%',
                    backgroundColor: 'hsl(var(--primary))',
                    color: 'hsl(var(--primary-foreground))',
                    padding: '13px 0',
                    fontSize: '16px',
                    fontWeight: '600',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    opacity: isLoading ? 0.7 : 1,
                  }}
                >
                  {isLoading ? "Logging in..." : "Log In"}
                </button>

                <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '14px' }}>
                  <p style={{ color: 'hsl(var(--foreground))', marginBottom: '10px' }}>
                    Don&apos;t have an account?{" "}
                    <Link href="/register" style={{ color: 'hsl(var(--foreground))', fontWeight: 'bold', textDecoration: 'underline' }}>
                      Register here
                    </Link>
                  </p>
                  <p style={{ color: 'hsl(var(--foreground))' }}>
                    <Link href="/forgot-password" style={{ color: 'hsl(var(--foreground))', fontWeight: 'bold', textDecoration: 'underline' }}>
                      Forgot password?
                    </Link>
                  </p>
                </div>
              </Form>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
