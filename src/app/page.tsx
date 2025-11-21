"use client"

import { PasswordGenerator } from "@/components/password-generator"
import { ModeToggle } from "@/components/mode-toggle"
import { Button } from "@/components/ui/button"
import { ScrambleText } from "@/components/ui/scramble-text"
import { Shield, Lock, Zap, Eye, Github, AlertTriangle } from "lucide-react"
import { motion } from "framer-motion"
import * as React from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"

export default function Home() {
  const [isUnlocked, setIsUnlocked] = React.useState(false)
  const [overlayVisible, setOverlayVisible] = React.useState(true)
  const [unlocking, setUnlocking] = React.useState(false)
  const overlayRef = React.useRef<HTMLDivElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (!isUnlocked) return

      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } })

        tl.from(".reveal-title", { y: 60, opacity: 0, duration: 0.8 })
          .from(".reveal-subtitle", { y: 30, opacity: 0, duration: 0.6 }, "-=0.4")
          .from(".reveal-panel", { opacity: 0, scale: 0.92, duration: 0.6 }, "-=0.3")
          .from(".reveal-section", { opacity: 0, y: 40, duration: 0.7, stagger: 0.2 }, "-=0.2")
      }, contentRef)

      return () => ctx.revert()
    },
    { scope: contentRef, dependencies: [isUnlocked] }
  )

  const handleUnlock = React.useCallback(() => {
    if (unlocking) return
    setUnlocking(true)

    const overlay = overlayRef.current
    if (!overlay) {
      setIsUnlocked(true)
      setOverlayVisible(false)
      setUnlocking(false)
      return
    }

    const scanLine = overlay.querySelector<HTMLElement>(".scan-line")

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      onComplete: () => {
        setOverlayVisible(false)
        setUnlocking(false)
      },
    })

    if (scanLine) {
      tl.to(scanLine, { yPercent: -120, duration: 0.55 })
        .to(scanLine, { yPercent: 0, duration: 0.55 })
    }

    tl.call(() => setIsUnlocked(true))
      .to(overlay, { autoAlpha: 0, duration: 0.6 }, "-=0.25")
  }, [unlocking])

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-hidden">
      {overlayVisible && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.2),transparent_70%)] bg-slate-950/95 backdrop-blur"
        >
          <div className="absolute inset-0 bg-[linear-gradient(transparent,rgba(59,130,246,0.08)),linear-gradient(90deg,transparent,rgba(168,85,247,0.08),transparent)] opacity-70" />
          <div className="absolute inset-0 pointer-events-none">
            <div className="scan-line absolute left-1/2 top-1/4 h-24 w-[140%] -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
          </div>

          <div className="relative w-[90%] max-w-lg overflow-hidden rounded-2xl border border-primary/30 bg-slate-950/80 p-8 text-left shadow-[0_0_40px_rgba(59,130,246,0.25)]">
            <div className="flex items-center gap-3 text-primary">
              <AlertTriangle className="h-6 w-6" />
              <span className="font-mono text-xs uppercase tracking-[0.55em]">Access Denied</span>
            </div>
            <div className="mt-6 space-y-3 font-mono text-sm leading-relaxed text-primary/80">
              <p>Unauthorized interface detected. Encryption layer active.</p>
              <p>Initiate de-obfuscation handshake to continue.</p>
            </div>
            <Button
              className="mt-8 w-full font-mono uppercase tracking-wider"
              size="lg"
              onClick={handleUnlock}
              disabled={unlocking}
            >
              {unlocking ? "Decrypting..." : "Deobfuscate Interface"}
            </Button>
          </div>
        </div>
      )}

      <div
        ref={contentRef}
        className={`transition-opacity duration-500 ${isUnlocked ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <header className="fixed top-0 w-full z-40 border-b bg-background/80 backdrop-blur-sm">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center space-x-2 font-bold text-xl">
              <Shield className="h-6 w-6 text-primary" />
              <span>SecurePass</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" asChild>
                <a href="https://github.com/Nevesto/password-manager" target="_blank" rel="noreferrer">
                  <Github className="h-5 w-5" />
                  <span className="sr-only">GitHub</span>
                </a>
              </Button>
              <ModeToggle />
            </div>
          </div>
        </header>

        <main className="pt-16">
          <section className="relative flex min-h-[80vh] flex-col justify-center overflow-hidden py-20 md:py-32">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.18),transparent_65%)]" />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(115deg,rgba(59,130,246,0.12),rgba(168,85,247,0.12),rgba(244,114,182,0.12))] opacity-60" />
            <div className="absolute inset-0 -z-10 bg-[url('data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 200 200\' fill=\'none\'%3E%3Cg opacity=\'0.08\'%3E%3Cpath d=\'M0 10h200M0 60h200M0 110h200M0 160h200M10 0v200M60 0v200M110 0v200M160 0v200\' stroke=\'%23ffffff\' stroke-width=\'1\'/%3E%3C/g%3E%3C/svg%3E')]" />

            <div className="container relative z-10 mx-auto px-4 text-center">
              <div className="mx-auto max-w-3xl space-y-8">
                <ScrambleText
                  key={isUnlocked ? "title-unlocked" : "title-locked"}
                  text="Secure Your Digital Life"
                  active={isUnlocked}
                  className="reveal-title text-4xl font-extrabold tracking-tight text-transparent md:text-6xl bg-clip-text bg-gradient-to-r from-primary via-purple-500 to-pink-500"
                />
                <p className="reveal-subtitle text-xl text-muted-foreground md:text-2xl">
                  Generate strong, unbreakable passwords instantly. No backend, no storage, 100% client-side security.
                </p>
                <div className="reveal-panel mx-auto w-full max-w-xl">
                  <PasswordGenerator />
                </div>
              </div>
            </div>
          </section>

          <section className="reveal-section py-20 bg-muted/30">
            <div className="container mx-auto px-4">
              <motion.h2
                className="text-3xl font-bold text-center mb-12"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                Why Choose SecurePass?
              </motion.h2>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                <FeatureCard
                  icon={<Lock className="h-10 w-10 text-primary" />}
                  title="Unbreakable Security"
                  description="Generate passwords with high entropy that are impossible to guess."
                  delay={0.1}
                />
                <FeatureCard
                  icon={<Zap className="h-10 w-10 text-primary" />}
                  title="Instant & Fast"
                  description="No server round-trips. Passwords are generated instantly in your browser."
                  delay={0.2}
                />
                <FeatureCard
                  icon={<Eye className="h-10 w-10 text-primary" />}
                  title="Privacy First"
                  description="We never store your passwords. Everything happens locally on your device."
                  delay={0.3}
                />
              </div>
            </div>
          </section>

          <section className="reveal-section py-20">
            <div className="container mx-auto px-4">
              <div className="mx-auto mb-12 max-w-3xl text-center">
                <h2 className="text-3xl font-bold mb-4">Password Security Tips</h2>
                <p className="text-muted-foreground">Keep your accounts safe with these best practices.</p>
              </div>

              <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
                <TipCard
                  number="01"
                  title="Use Unique Passwords"
                  description="Never reuse passwords across different sites. If one site is breached, your other accounts remain safe."
                />
                <TipCard
                  number="02"
                  title="Enable 2FA"
                  description="Two-factor authentication adds an extra layer of security beyond just your password."
                />
                <TipCard
                  number="03"
                  title="Use a Password Manager"
                  description="You only need to remember one master password. Let the manager handle the rest."
                />
                <TipCard
                  number="04"
                  title="Update Regularly"
                  description="Change your critical passwords periodically to reduce the risk of compromised credentials."
                />
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t bg-background py-8">
          <div className="container mx-auto px-4 text-center text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} SecurePass. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  )
}

function FeatureCard({ icon, title, description, delay }: { icon: React.ReactNode, title: string, description: string, delay: number }) {
  return (
    <motion.div 
      className="p-6 rounded-xl border bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
    >
      <div className="mb-4 p-3 bg-primary/10 w-fit rounded-full">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </motion.div>
  )
}

function TipCard({ number, title, description }: { number: string, title: string, description: string }) {
  return (
    <motion.div 
      className="flex items-start space-x-4 p-6 rounded-lg border bg-card/50 hover:bg-card transition-colors"
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <span className="text-4xl font-bold text-primary/20">{number}</span>
      <div>
        <h3 className="text-lg font-semibold mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </motion.div>
  )
}
