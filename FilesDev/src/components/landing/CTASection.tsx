import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';

export function CTASection() {
  return (
    <section className="py-20 md:py-28 bg-muted/50">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl gradient-secondary p-8 md:p-16 text-center shadow-elevated">
          {/* Background decoration */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 right-0 w-64 h-64 bg-background/5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-background/5 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />
          </div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background/10 text-secondary-foreground text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              Join thousands of users
            </div>

            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-secondary-foreground mb-6 max-w-2xl mx-auto">
              Ready to Make a Difference?
            </h2>

            <p className="text-xl text-secondary-foreground/80 mb-10 max-w-xl mx-auto">
              Whether you're looking for work or need help with a job, 
              start your journey today.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                size="xl" 
                className="bg-background text-secondary hover:bg-background/90 shadow-card"
                asChild
              >
                <Link to="/register">
                  Get Started Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button 
                variant="ghost" 
                size="xl" 
                className="text-secondary-foreground hover:bg-background/10"
                asChild
              >
                <Link to="/login">
                  Already have an account? Log in
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
