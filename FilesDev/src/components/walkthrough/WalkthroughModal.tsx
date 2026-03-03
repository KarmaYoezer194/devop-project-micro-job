import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';
import { 
  Briefcase, 
  Search, 
  CheckCircle, 
  DollarSign, 
  Star,
  FileText,
  Users,
  ArrowRight,
  ArrowLeft,
  X
} from 'lucide-react';

interface WalkthroughStep {
  icon: React.ReactNode;
  title: string;
  description: string;
  forRole: 'worker' | 'provider' | 'both';
}

const workerSteps: WalkthroughStep[] = [
  {
    icon: <Search className="h-12 w-12" />,
    title: 'Browse Available Jobs',
    description: 'Look through job listings in your area. Filter by category, pay, and deadline to find the perfect opportunity.',
    forRole: 'worker',
  },
  {
    icon: <FileText className="h-12 w-12" />,
    title: 'Apply for Jobs',
    description: 'Found a job you like? Click "Apply" and send a short message about why you\'re a great fit.',
    forRole: 'worker',
  },
  {
    icon: <CheckCircle className="h-12 w-12" />,
    title: 'Complete the Work',
    description: 'Once accepted, do your best work. When finished, mark the job as completed.',
    forRole: 'worker',
  },
  {
    icon: <DollarSign className="h-12 w-12" />,
    title: 'Receive Payment',
    description: 'After the provider confirms completion, you\'ll receive your payment. Easy and secure!',
    forRole: 'worker',
  },
  {
    icon: <Star className="h-12 w-12" />,
    title: 'Rate & Review',
    description: 'Share your experience by rating the job provider. Build your reputation for future opportunities.',
    forRole: 'worker',
  },
];

const providerSteps: WalkthroughStep[] = [
  {
    icon: <Briefcase className="h-12 w-12" />,
    title: 'Post a New Job',
    description: 'Create a job listing with a clear title, description, payment amount, and deadline.',
    forRole: 'provider',
  },
  {
    icon: <Users className="h-12 w-12" />,
    title: 'Review Applications',
    description: 'Workers will apply to your job. Review their profiles and messages to choose the best candidate.',
    forRole: 'provider',
  },
  {
    icon: <CheckCircle className="h-12 w-12" />,
    title: 'Track Progress',
    description: 'Monitor the job status. Communicate with the worker if needed.',
    forRole: 'provider',
  },
  {
    icon: <DollarSign className="h-12 w-12" />,
    title: 'Make Payment',
    description: 'Once the work is complete, confirm and make the payment. Secure and simple.',
    forRole: 'provider',
  },
  {
    icon: <Star className="h-12 w-12" />,
    title: 'Rate the Worker',
    description: 'Leave a rating and review for the worker. Help others make informed decisions.',
    forRole: 'provider',
  },
];

export function WalkthroughModal() {
  const { user, isFirstTime, completeWalkthrough } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);

  if (!user || !isFirstTime) return null;

  const steps = user.role === 'worker' ? workerSteps : providerSteps;
  const step = steps[currentStep];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeWalkthrough();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    completeWalkthrough();
  };

  return (
    <Dialog open={true} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Welcome, {user.name}!</h3>
            <p className="text-sm text-muted-foreground">Let's show you how this works</p>
          </div>
          <button
            onClick={handleSkip}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Skip walkthrough"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-2xl bg-secondary/10 text-secondary mb-6">
            {step.icon}
          </div>
          <h4 className="text-2xl font-bold text-foreground mb-3">
            {step.title}
          </h4>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-md mx-auto">
            {step.description}
          </p>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 pb-6">
          {steps.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentStep(index)}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                index === currentStep 
                  ? 'bg-secondary w-6' 
                  : 'bg-border hover:bg-muted-foreground/30'
              }`}
              aria-label={`Go to step ${index + 1}`}
            />
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border bg-muted/50">
          <Button
            variant="ghost"
            onClick={handlePrev}
            disabled={currentStep === 0}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <Button variant="secondary" onClick={handleNext}>
            {currentStep === steps.length - 1 ? (
              <>
                Get Started
                <CheckCircle className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
