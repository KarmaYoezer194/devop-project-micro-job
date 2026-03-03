import { ReactNode } from 'react';

interface StatCardProps {
  icon: ReactNode;
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: number;
    positive: boolean;
  };
  variant?: 'default' | 'success' | 'warning' | 'accent';
}

export function StatCard({ icon, title, value, subtitle, trend, variant = 'default' }: StatCardProps) {
  const variantStyles = {
    default: 'bg-secondary/10 text-secondary',
    success: 'bg-success/10 text-success',
    warning: 'bg-accent/10 text-accent',
    accent: 'bg-primary/10 text-primary',
  };

  return (
    <div className="bg-card rounded-2xl p-6 shadow-soft border border-border hover:shadow-card transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${variantStyles[variant]}`}>
          {icon}
        </div>
        {trend && (
          <span className={`text-sm font-medium ${trend.positive ? 'text-success' : 'text-destructive'}`}>
            {trend.positive ? '+' : ''}{trend.value}%
          </span>
        )}
      </div>
      <h3 className="text-sm font-medium text-muted-foreground mb-1">{title}</h3>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      {subtitle && (
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
      )}
    </div>
  );
}
