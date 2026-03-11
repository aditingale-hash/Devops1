import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Activity, Brain, BarChart3, GitBranch, Shield, Zap } from "lucide-react";
import Navbar from "@/components/Navbar";
import FlowerIcon from "@/components/FlowerIcon";

const features = [
  { icon: GitBranch, title: "Pipeline Monitoring", desc: "Track CI/CD workflows in real-time across all branches" },
  { icon: Brain, title: "AI Failure Analysis", desc: "Get instant root cause analysis and fix suggestions" },
  { icon: BarChart3, title: "Health Metrics", desc: "Monitor success rates, build durations, and trends" },
  { icon: Shield, title: "Security Insights", desc: "Surface risky runs and security-relevant failures quickly" },
  { icon: Zap, title: "Instant Insights", desc: "No setup required — just paste your repo URL" },
  { icon: Activity, title: "Real-time Status", desc: "Live updates for running, passed, and failed builds" },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-14">
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-24 sm:py-32 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
              <FlowerIcon className="h-3 w-3" />
              AI-Powered DevOps Intelligence
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-foreground leading-tight">
              Your CI/CD Pipelines,{" "}
              <span className="text-gradient">Explained by AI</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
              Paste a GitHub repo URL and instantly get pipeline status and AI-generated explanations for every failure.
            </p>

            <div className="mt-8 flex items-center justify-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:shadow-primary/40 hover:scale-105"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How it Works */}
      <section className="relative border-t border-border/50 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">How It Works</h2>
            <p className="mt-2 text-muted-foreground">Three steps to full pipeline visibility</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: "01", title: "Paste Repo URL", desc: "Enter any GitHub repository URL to get started" },
              { step: "02", title: "View Pipelines", desc: "See workflow runs, statuses, and failure details" },
              { step: "03", title: "Get AI Insights", desc: "Failed builds are analyzed with root cause and fix suggestions" },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
                viewport={{ once: true }}
                className="rounded-lg border border-border bg-card p-6 text-center"
              >
                <span className="text-3xl font-black text-primary/20">{item.step}</span>
                <h3 className="mt-2 text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Features</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.35 }}
                viewport={{ once: true }}
                className="group rounded-lg border border-border bg-card p-5 transition-all hover:border-primary/20 hover:glow-primary"
              >
                <f.icon className="h-5 w-5 text-primary mb-3" />
                <h3 className="text-sm font-semibold text-foreground">{f.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <FlowerIcon className="h-3.5 w-3.5 text-primary" />
            <span>AI DevOps Dashboard</span>
          </div>
          <span>Built with React + TypeScript</span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
