"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface DotMatrixAuthShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  cardClassName?: string;
  logoHref?: string;
  logoSrc?: string;
  logoAlt?: string;
}

/**
 * Full-page dual-theme (light/dark) WebGL dot-matrix shader backdrop + centered auth modal card.
 * Watches the `.dark` class on <html> and updates both the UI surfaces and WebGL dot colors live.
 */
export function DotMatrixAuthShell({
  title,
  subtitle,
  children,
  footer,
  className,
  cardClassName,
  logoHref = "/",
  logoSrc = "/college_logo.png",
  logoAlt = "APS College of Engineering",
}: DotMatrixAuthShellProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    let renderer: any;
    let geometry: any;
    let material: any;
    let scene: any;
    let camera: any;
    let animationId = 0;
    let handleResize: (() => void) | undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    import("three")
      .then((THREE) => {
        if (!canvasRef.current || !active) return;
        const canvas = canvasRef.current;

        try {
          renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: false,
            powerPreference: "low-power",
          });
        } catch {
          return;
        }

        const getSize = () => ({
          w: window.innerWidth,
          h: window.innerHeight,
          dpr: Math.min(window.devicePixelRatio || 1, 2),
        });

        const initial = getSize();
        renderer.setPixelRatio(initial.dpr);
        renderer.setSize(initial.w, initial.h);

        scene = new THREE.Scene();
        camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

        // White dots on dark mode, subtle dark-zinc dots on light mode
        const dotColor = isDark
          ? new THREE.Vector3(1, 1, 1)
          : new THREE.Vector3(0.08, 0.08, 0.08);
        const dotOpacities = isDark
          ? [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 0.8, 0.8, 0.8, 1.0]
          : [0.08, 0.08, 0.1, 0.14, 0.14, 0.16, 0.22, 0.22, 0.26, 0.32];

        const uniforms = {
          u_time: { value: prefersReduced ? 3.0 : 0 },
          u_resolution: {
            value: new THREE.Vector2(initial.w * 2, initial.h * 2),
          },
          u_opacities: { value: dotOpacities },
          u_colors: {
            value: [dotColor, dotColor, dotColor, dotColor, dotColor, dotColor],
          },
          u_total_size: { value: 20.0 },
          u_dot_size: { value: 6.0 },
          u_reverse: { value: 0 },
        };

        material = new THREE.ShaderMaterial({
          vertexShader: `
            precision mediump float;
            uniform vec2 u_resolution;
            out vec2 fragCoord;
            void main() {
              gl_Position = vec4(position, 1.0);
              fragCoord = (position.xy + 1.0) * 0.5 * u_resolution;
              fragCoord.y = u_resolution.y - fragCoord.y;
            }
          `,
          fragmentShader: `
            precision mediump float;
            in vec2 fragCoord;

            uniform float u_time;
            uniform float u_opacities[10];
            uniform vec3 u_colors[6];
            uniform float u_total_size;
            uniform float u_dot_size;
            uniform vec2 u_resolution;
            uniform int u_reverse;

            out vec4 fragColor;

            float PHI = 1.61803398874989484820459;
            float random(vec2 xy) {
              return fract(tan(distance(xy * PHI, xy) * 0.5) * xy.x);
            }

            void main() {
              vec2 st = fragCoord.xy;
              st.x -= abs(floor((mod(u_resolution.x, u_total_size) - u_dot_size) * 0.5));
              st.y -= abs(floor((mod(u_resolution.y, u_total_size) - u_dot_size) * 0.5));

              float opacity = step(0.0, st.x) * step(0.0, st.y);

              vec2 st2 = vec2(int(st.x / u_total_size), int(st.y / u_total_size));

              float frequency = 5.0;
              float show_offset = random(st2);
              float rand = random(st2 * floor((u_time / frequency) + show_offset + frequency));
              opacity *= u_opacities[int(rand * 10.0)];
              opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.x / u_total_size));
              opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.y / u_total_size));

              vec3 color = u_colors[int(show_offset * 6.0)];

              float animation_speed_factor = 3.0;
              vec2 center_grid = u_resolution / 2.0 / u_total_size;
              float dist_from_center = distance(center_grid, st2);

              float timing_offset_intro = dist_from_center * 0.01 + (random(st2) * 0.15);

              float current_timing_offset = timing_offset_intro;
              opacity *= step(current_timing_offset, u_time * animation_speed_factor);
              opacity *= clamp((1.0 - step(current_timing_offset + 0.1, u_time * animation_speed_factor)) * 1.25, 1.0, 1.25);

              fragColor = vec4(color, opacity);
            }
          `,
          uniforms,
          glslVersion: THREE.GLSL3,
          transparent: true,
        });

        geometry = new THREE.PlaneGeometry(2, 2);
        const mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        const renderFrame = () => {
          renderer.render(scene, camera);
        };

        if (prefersReduced) {
          renderFrame();
        } else {
          const startTime = performance.now();
          const animate = () => {
            if (!active) return;
            animationId = requestAnimationFrame(animate);
            uniforms.u_time.value = (performance.now() - startTime) / 1000.0;
            renderFrame();
          };
          animate();
        }

        handleResize = () => {
          if (!renderer) return;
          const next = getSize();
          renderer.setPixelRatio(next.dpr);
          renderer.setSize(next.w, next.h);
          uniforms.u_resolution.value.set(next.w * 2, next.h * 2);
          if (prefersReduced) renderFrame();
        };
        window.addEventListener("resize", handleResize);
      })
      .catch(() => {
        // Fallback: solid light/dark backdrop
      });

    return () => {
      active = false;
      if (handleResize) window.removeEventListener("resize", handleResize);
      if (animationId) cancelAnimationFrame(animationId);
      if (renderer) renderer.dispose();
      if (geometry) geometry.dispose();
      if (material) material.dispose();
    };
  }, [isDark]);

  return (
    <div
      className={cn(
        "relative w-full min-h-[100dvh] flex items-center justify-center overflow-x-hidden bg-white dark:bg-black text-black dark:text-white px-4 py-12 pt-24 pb-16",
        className
      )}
    >
      {/* Full-viewport WebGL Dot-Matrix Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-0 w-full h-full pointer-events-none"
      />

      {/* Theme-aware Radial Vignette */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background: isDark
            ? "radial-gradient(circle at center, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.22) 55%, rgba(0,0,0,0) 100%)"
            : "radial-gradient(circle at center, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.25) 55%, rgba(255,255,255,0) 100%)",
        }}
      />

      {/* Centered Auth Card */}
      <div
        className={cn(
          "relative z-[2] w-full max-w-[400px] rounded-2xl border border-black/[0.08] dark:border-[#262626] bg-white/95 dark:bg-[#121212]/95 p-6 sm:p-8 shadow-[0_12px_48px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_48px_rgba(0,0,0,0.85)] backdrop-blur-sm flex flex-col items-center",
          cardClassName
        )}
      >
        <Link
          href={logoHref as any}
          aria-label={logoAlt}
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-black/10 dark:border-[#333] bg-[#fafafa] dark:bg-[#0a0a0a] transition-colors hover:border-black/25 dark:hover:border-[#555]"
        >
          <img
            src={logoSrc}
            alt={logoAlt}
            className="h-8 w-auto object-contain brightness-0 dark:invert"
          />
        </Link>

        <h1 className="text-center text-xl sm:text-[1.4rem] font-medium tracking-[-0.025em] text-black dark:text-white leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 text-center text-sm text-[#666] dark:text-[#8a8a8a] leading-relaxed">
            {subtitle}
          </p>
        )}

        <div className="mt-6 w-full">{children}</div>

        {footer && (
          <div className="mt-5 w-full text-center text-xs text-[#717171] dark:text-[#6f6f6f] leading-relaxed">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Default standalone demo export matching the original modern-login-signup contract.
 */
export default function Component() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <DotMatrixAuthShell
      title={isLogin ? "Sign in to Account" : "Sign up for Account"}
      subtitle={
        isLogin
          ? "Sign in to your APSConnect account."
          : "Create a new account to get started."
      }
      footer={
        <span>
          APS College of Engineering &middot;{" "}
          <Link
            href="/"
            className="text-black/70 dark:text-[#a3a3a3] underline underline-offset-2 hover:text-black dark:hover:text-white"
          >
            Back to campus site
          </Link>
        </span>
      }
    >
      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-3 w-full"
      >
        {!isLogin && (
          <input
            type="text"
            placeholder="Full Name"
            required
            className="w-full h-11 rounded-md border border-black/15 dark:border-[#333] bg-white dark:bg-black px-3.5 text-sm text-black dark:text-white placeholder:text-[#8a8a8a] outline-none focus:border-black/40 dark:focus:border-[#666]"
          />
        )}
        <input
          type="email"
          placeholder="name@example.com"
          required
          className="w-full h-11 rounded-md border border-black/15 dark:border-[#333] bg-white dark:bg-black px-3.5 text-sm text-black dark:text-white placeholder:text-[#8a8a8a] outline-none focus:border-black/40 dark:focus:border-[#666]"
        />
        <button
          type="submit"
          className="w-full h-11 rounded-md bg-black dark:bg-[#ededed] text-white dark:text-black text-sm font-medium transition-opacity hover:opacity-85"
        >
          {isLogin ? "Continue with Email" : "Sign Up with Email"}
        </button>
      </form>

      <div className="mt-5 text-center text-sm text-[#666] dark:text-[#8a8a8a]">
        {isLogin ? (
          <>
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={() => setIsLogin(false)}
              className="text-black dark:text-white font-medium hover:underline"
            >
              Sign Up
            </button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => setIsLogin(true)}
              className="text-black dark:text-white font-medium hover:underline"
            >
              Sign In
            </button>
          </>
        )}
      </div>
    </DotMatrixAuthShell>
  );
}
