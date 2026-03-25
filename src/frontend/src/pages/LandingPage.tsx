import { Button } from "@/components/ui/button";
import { BookOpen, Loader2, Shield, TrendingUp, Users } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LandingPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="bg-primary sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/school-crest-transparent.dim_120x120.png"
              alt="Magomano Secondary School Crest"
              className="h-10 w-10 rounded-full"
            />
            <div>
              <p className="text-primary-foreground font-bold text-sm leading-tight">
                MAGOMANO SECONDARY SCHOOL
              </p>
              <p className="text-gold text-xs tracking-widest">PARENT PORTAL</p>
            </div>
          </div>
          <Button
            data-ocid="landing.login_button"
            onClick={() => login()}
            disabled={isLoggingIn}
            className="bg-gold hover:bg-accent/90 text-primary-foreground font-semibold px-6"
          >
            {isLoggingIn ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {isLoggingIn ? "Signing in..." : "Login to Portal"}
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-primary text-primary-foreground py-24 px-6 flex-1 flex items-center">
        <div className="max-w-7xl mx-auto w-full grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-gold text-sm font-semibold tracking-widest uppercase mb-3">
              Magomano Secondary School
            </p>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
              Stay Connected With Your Child's Education
            </h1>
            <p className="text-primary-foreground/80 text-lg mb-8">
              Access real-time academic performance, fee statements, and school
              updates all in one secure portal — designed for Magomano Secondary
              School parents.
            </p>
            <Button
              data-ocid="landing.cta_button"
              size="lg"
              onClick={() => login()}
              disabled={isLoggingIn}
              className="bg-gold hover:bg-accent/90 text-primary-foreground font-bold text-base px-8 py-3 rounded-md"
            >
              {isLoggingIn ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : null}
              {isLoggingIn ? "Signing in..." : "Access Parent Portal"}
            </Button>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex justify-center"
          >
            <img
              src="/assets/generated/school-crest-transparent.dim_120x120.png"
              alt="School Crest"
              className="w-56 h-56 object-contain opacity-90"
            />
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6 bg-background">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground text-center mb-10">
            Everything You Need to Support Your Child
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                icon: BookOpen,
                title: "Academic Grades",
                desc: "View subject-by-subject grades, scores, and exam results for each term.",
              },
              {
                icon: TrendingUp,
                title: "Performance Tracking",
                desc: "Track academic progress across terms and identify areas for improvement.",
              },
              {
                icon: Users,
                title: "Multiple Children",
                desc: "Manage all your children's records from a single account.",
              },
              {
                icon: Shield,
                title: "Fee Statements",
                desc: "Check fee balances, payment history, and outstanding amounts in KES.",
              },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i, duration: 0.4 }}
                className="bg-card rounded-lg p-6 shadow-card border border-border"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">
                  {f.title}
                </h3>
                <p className="text-muted-foreground text-sm">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground/70 py-6 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-sm">
          <p>
            © {new Date().getFullYear()} Magomano Secondary School. All rights
            reserved.
          </p>
          <p>
            Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              className="text-gold hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
