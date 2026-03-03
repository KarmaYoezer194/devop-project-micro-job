import { Briefcase, DollarSign, Users, TrendingUp } from 'lucide-react';
import { mockStats } from '@/data/mockData';
import { useEffect, useState } from 'react';

interface StatCardProps {
  icon: React.ReactNode;
  value: number;
  label: string;
  prefix?: string;
  suffix?: string;
  delay?: number;
}

function StatCard({ icon, value, label, prefix = '', suffix = '', delay = 0 }: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const duration = 2000;
      const steps = 60;
      const increment = value / steps;
      let current = 0;

      const interval = setInterval(() => {
        current += increment;
        if (current >= value) {
          setDisplayValue(value);
          clearInterval(interval);
        } else {
          setDisplayValue(Math.floor(current));
        }
      }, duration / steps);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  const formatValue = (val: number) => {
    if (val >= 1000) {
      return (val / 1000).toFixed(1) + 'K';
    }
    return val.toLocaleString();
  };

  return (
    <div className="relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-secondary/20 to-transparent rounded-2xl transform group-hover:scale-105 transition-transform duration-300" />
      <div className="relative bg-card border-2 border-secondary/20 rounded-2xl p-6 md:p-8 text-center shadow-card hover:shadow-elevated transition-all duration-300">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-success/10 text-success mb-4">
          {icon}
        </div>
        <div className="text-3xl md:text-4xl font-bold text-success mb-2 animate-count-up">
          {prefix}{formatValue(displayValue)}{suffix}
        </div>
        <div className="text-muted-foreground font-medium">{label}</div>
      </div>
    </div>
  );
}

export function ImpactStats() {
  return (
    <section id="impact" className="py-20 md:py-28 bg-background">
      <div className="container">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-headline font-bold text-foreground mb-4">
            Our Impact So Far
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Together, we're creating real opportunities and lifting communities out of poverty.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={<Briefcase className="h-7 w-7" />}
            value={mockStats.jobsCreated}
            label="Jobs Created"
            delay={0}
          />
          <StatCard
            icon={<DollarSign className="h-7 w-7" />}
            value={mockStats.incomeEarned}
            label="Income Earned"
            prefix="$"
            delay={200}
          />
          <StatCard
            icon={<Users className="h-7 w-7" />}
            value={mockStats.workersSupported}
            label="Workers Supported"
            delay={400}
          />
          <StatCard
            icon={<TrendingUp className="h-7 w-7" />}
            value={mockStats.activeJobs}
            label="Active Jobs"
            delay={600}
          />
        </div>
      </div>
    </section>
  );
}
