import { UserPlus, Search, Briefcase, Star } from 'lucide-react';

const steps = [
  {
    icon: <UserPlus className="h-8 w-8" />,
    title: 'Sign Up',
    description: 'Create your free account in seconds. Choose if you want to find work or hire help.',
    color: 'bg-secondary/10 text-secondary',
  },
  {
    icon: <Search className="h-8 w-8" />,
    title: 'Find or Post a Job',
    description: 'Workers browse available jobs. Providers post what they need done.',
    color: 'bg-accent/10 text-accent',
  },
  {
    icon: <Briefcase className="h-8 w-8" />,
    title: 'Work Together',
    description: 'Connect, agree on terms, and get the job done. Simple and transparent.',
    color: 'bg-success/10 text-success',
  },
  {
    icon: <Star className="h-8 w-8" />,
    title: 'Pay & Rate',
    description: 'Secure payment after completion. Build your reputation with ratings.',
    color: 'bg-primary/10 text-primary',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 md:py-28 bg-muted/50">
      <div className="container">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-headline font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Getting started is easy. Follow these simple steps to begin your journey.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {/* Connector line for desktop */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-1/2 w-full h-0.5 bg-border" />
              )}
              
              <div className="relative bg-card rounded-2xl p-6 shadow-soft hover:shadow-card transition-all duration-300 text-center">
                {/* Step number */}
                <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-sm font-bold shadow-md">
                  {index + 1}
                </div>
                
                {/* Icon */}
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${step.color} mb-5`}>
                  {step.icon}
                </div>
                
                {/* Content */}
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
