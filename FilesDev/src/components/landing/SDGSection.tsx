import { Heart, Globe, Target } from 'lucide-react';

export function SDGSection() {
  return (
    <section id="about" className="py-20 md:py-28 bg-background">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Target className="h-4 w-4" />
              United Nations SDG 1
            </div>
            
            <h2 className="text-headline font-bold text-foreground mb-6">
              End Poverty in All Its Forms Everywhere
            </h2>
            
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Sustainable Development Goal 1 aims to end poverty in all its forms everywhere by 2030. 
              We contribute to this goal by creating income opportunities and connecting people 
              who need work with those who need help.
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <Heart className="h-5 w-5 text-success" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Economic Empowerment</h4>
                  <p className="text-muted-foreground">Enable individuals to earn income through their skills and labor.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <Globe className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Community Building</h4>
                  <p className="text-muted-foreground">Connect local workers with local opportunities to strengthen communities.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Target className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Sustainable Impact</h4>
                  <p className="text-muted-foreground">Create lasting change through skill development and fair wages.</p>
                </div>
              </div>
            </div>
          </div>

          {/* SDG 1 Visual */}
          <div className="relative">
            <div className="aspect-square max-w-md mx-auto">
              <div className="absolute inset-0 bg-primary/5 rounded-3xl transform rotate-6" />
              <div className="relative bg-primary rounded-3xl p-8 md:p-12 text-center shadow-elevated">
                <div className="text-8xl md:text-9xl font-bold text-primary-foreground/20 mb-4">1</div>
                <h3 className="text-2xl md:text-3xl font-bold text-primary-foreground mb-3">
                  No Poverty
                </h3>
                <p className="text-primary-foreground/80 text-lg">
                  End poverty in all its forms everywhere
                </p>
                <div className="mt-8 flex justify-center gap-4">
                  <div className="w-3 h-3 rounded-full bg-primary-foreground/40" />
                  <div className="w-3 h-3 rounded-full bg-primary-foreground/60" />
                  <div className="w-3 h-3 rounded-full bg-primary-foreground/80" />
                  <div className="w-3 h-3 rounded-full bg-primary-foreground" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
