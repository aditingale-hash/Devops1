import { ReactNode } from "react";

interface HealthCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  trend?: "up" | "down" | "neutral";
  accentColor?: "primary" | "accent" | "destructive" | "warning";
}

const accentMap = {
  primary: "border-primary/20 glow-primary",
  accent: "border-accent/20 glow-accent",
  destructive: "border-destructive/20",
  warning: "border-warning/20",
};

const iconBgMap = {
  primary: "bg-primary/10 text-primary",
  accent: "bg-accent/10 text-accent",
  destructive: "bg-destructive/10 text-destructive",
  warning: "bg-warning/10 text-warning",
};

const HealthCard = ({ title, value, subtitle, icon, accentColor = "primary" }: HealthCardProps) => {
  return (
    <div className={`rounded-lg border bg-card p-5 transition-all duration-300 hover:scale-[1.02] ${accentMap[accentColor]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className={`rounded-lg p-2.5 ${iconBgMap[accentColor]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default HealthCard;
