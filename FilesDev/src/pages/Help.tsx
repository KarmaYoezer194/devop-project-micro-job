import { useAuth } from '@/context/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Plus,
  Users,
  DollarSign,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  Star,
  MessageCircle,
  HelpCircle,
  ChevronRight,
  Shield,
  Phone,
} from 'lucide-react';

export default function Help() {
  const { user } = useAuth();
  const isProvider = user?.role === 'provider';
  const isWorker = user?.role === 'worker';

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Help Center
          </h1>
          <p className="text-muted-foreground">
            Learn how to use the platform and get the most out of your experience
          </p>
        </div>

        {/* Quick Start Guide */}
        {isProvider && (
          <Card className="border-accent/20 bg-accent/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-accent-foreground">
                <Briefcase className="h-5 w-5" />
                Job Provider Quick Start
              </CardTitle>
              <CardDescription>
                Get started with posting jobs and finding workers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center">
                    <span className="text-accent-foreground font-bold">1</span>
                  </div>
                  <h3 className="font-semibold text-foreground">Post a Job</h3>
                  <p className="text-sm text-muted-foreground">
                    Click "Post Job" and fill in the job details, requirements, and payment.
                  </p>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/dashboard/post-job">
                      <Plus className="h-4 w-4 mr-1.5" />
                      Post Now
                    </Link>
                  </Button>
                </div>
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center">
                    <span className="text-accent-foreground font-bold">2</span>
                  </div>
                  <h3 className="font-semibold text-foreground">Review Applications</h3>
                  <p className="text-sm text-muted-foreground">
                    Workers will apply to your job. Review their profiles and ratings.
                  </p>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/dashboard/applications">
                      <Users className="h-4 w-4 mr-1.5" />
                      View Applications
                    </Link>
                  </Button>
                </div>
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center">
                    <span className="text-accent-foreground font-bold">3</span>
                  </div>
                  <h3 className="font-semibold text-foreground">Accept a Worker</h3>
                  <p className="text-sm text-muted-foreground">
                    Choose the best candidate and accept their application to start the job.
                  </p>
                  <Badge variant="secondary">In Applications Tab</Badge>
                </div>
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center">
                    <span className="text-accent-foreground font-bold">4</span>
                  </div>
                  <h3 className="font-semibold text-foreground">Complete & Pay</h3>
                  <p className="text-sm text-muted-foreground">
                    Once work is done, mark the job complete and process payment.
                  </p>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/dashboard/payments">
                      <DollarSign className="h-4 w-4 mr-1.5" />
                      Payments
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* FAQs */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Provider FAQs */}
          {isProvider && (
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5" />
                    Frequently Asked Questions - Job Providers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="post-job">
                      <AccordionTrigger>How do I post a new job?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        Navigate to the "Post Job" page from the sidebar or dashboard. Fill in all required fields:
                        <ul className="list-disc list-inside mt-2 space-y-1">
                          <li>Job title and description</li>
                          <li>Category and location</li>
                          <li>Required skills</li>
                          <li>Payment amount</li>
                          <li>Deadline (optional)</li>
                        </ul>
                        Click "Post Job" to publish it. Your job will immediately appear in the job listings.
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="job-status">
                      <AccordionTrigger>What are the different job statuses?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        <div className="space-y-2 mt-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-200">Open</Badge>
                            <span>Job is active and workers can apply</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="default" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">In Progress</Badge>
                            <span>You've accepted a worker and work has begun</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="default">Completed</Badge>
                            <span>Work is finished and payment processed</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="destructive">Cancelled</Badge>
                            <span>Job was cancelled before completion</span>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="applications">
                      <AccordionTrigger>How do I manage job applications?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        Go to "Applications" in the sidebar to see all applications for your jobs. For each applicant:
                        <ul className="list-disc list-inside mt-2 space-y-1">
                          <li>View their profile and rating</li>
                          <li>Read their application message</li>
                          <li>Click "Accept" to hire them (job status changes to "In Progress")</li>
                          <li>Click "Reject" to decline their application</li>
                        </ul>
                        You can only accept one worker per job.
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="complete-job">
                      <AccordionTrigger>How do I complete a job and pay the worker?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        When the work is finished:
                        <ol className="list-decimal list-inside mt-2 space-y-1">
                          <li>Go to "My Jobs" and find the job</li>
                          <li>Click "Mark Complete" button</li>
                          <li>The job status changes to "Completed"</li>
                          <li>Process payment through the "Payments" section</li>
                          <li>Rate the worker to help other providers</li>
                        </ol>
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="cancel-job">
                      <AccordionTrigger>Can I cancel a job?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        Yes, you can cancel a job if it hasn't been completed yet. Go to "My Jobs", find the job,
                        and click "Cancel". Note that:
                        <ul className="list-disc list-inside mt-2 space-y-1">
                          <li>If workers have applied, they'll be notified</li>
                          <li>If a worker was already accepted, consider communicating with them first</li>
                          <li>Cancelled jobs cannot be reopened</li>
                        </ul>
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="payment">
                      <AccordionTrigger>How does payment work?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        You set the payment amount when posting the job. After the job is completed:
                        <ul className="list-disc list-inside mt-2 space-y-1">
                          <li>Go to the "Payments" section</li>
                          <li>Review completed jobs awaiting payment</li>
                          <li>Process payment to the worker</li>
                          <li>Payment methods depend on your account settings</li>
                        </ul>
                        The platform may charge a small service fee.
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="worker-rating">
                      <AccordionTrigger>How do worker ratings work?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        After completing a job, you can rate the worker (1-5 stars) and leave a review.
                        This helps other providers make informed decisions. Worker ratings are calculated
                        from all their completed jobs and displayed on their profile.
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Worker FAQs */}
          {isWorker && (
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5" />
                    Frequently Asked Questions - Workers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="find-jobs">
                      <AccordionTrigger>How do I find and apply for jobs?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        Browse available jobs in the "Browse Jobs" section. Filter by category, location,
                        or payment. When you find a suitable job, click "Apply" and submit a brief message
                        explaining why you're a good fit. Wait for the provider to review your application.
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="application-status">
                      <AccordionTrigger>How do I check my application status?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        Go to "My Applications" to see all your applications and their current status:
                        <div className="space-y-2 mt-2">
                          <Badge variant="secondary">Pending</Badge> - Waiting for provider review
                          <br />
                          <Badge variant="default">Accepted</Badge> - You've been hired! Check your dashboard
                          <br />
                          <Badge variant="destructive">Rejected</Badge> - Provider chose another candidate
                        </div>
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="get-paid">
                      <AccordionTrigger>When and how do I get paid?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        Once you complete the job and the provider marks it as done, payment will be
                        processed. Check "Payments" to see your earnings. Payment methods and timing
                        depend on the platform's payment system.
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="rating">
                      <AccordionTrigger>How do I improve my rating?</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        Complete jobs on time, communicate professionally, and deliver quality work.
                        Higher ratings increase your chances of being accepted for future jobs.
                        Providers can see your rating when reviewing applications.
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Contact & Support */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Need More Help?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Documentation</h4>
                    <p className="text-sm text-muted-foreground">
                      Read our detailed guides and tutorials
                    </p>
                    <Button variant="link" size="sm" className="h-auto p-0">
                      View Docs <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Shield className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Safety Center</h4>
                    <p className="text-sm text-muted-foreground">
                      Learn about safety and security
                    </p>
                    <Button variant="link" size="sm" className="h-auto p-0">
                      Learn More <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Contact Support</h4>
                    <p className="text-sm text-muted-foreground">
                      Get help from our support team
                    </p>
                    <Button variant="link" size="sm" className="h-auto p-0">
                      Contact Us <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
              <CardContent className="p-6 text-center space-y-4">
                <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center mx-auto">
                  <Star className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Rate Your Experience</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Your feedback helps us improve
                  </p>
                </div>
                <Button variant="accent" size="sm">
                  Give Feedback
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Tips Section */}
        {isProvider && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-success" />
                Tips for Success
              </CardTitle>
              <CardDescription>
                Best practices for job providers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <h4 className="font-medium text-foreground">Write Clear Descriptions</h4>
                  <p className="text-sm text-muted-foreground">
                    Detailed job descriptions attract better-qualified workers
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                  <DollarSign className="h-5 w-5 text-success" />
                  <h4 className="font-medium text-foreground">Competitive Payment</h4>
                  <p className="text-sm text-muted-foreground">
                    Fair rates attract more applications and better talent
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                  <Clock className="h-5 w-5 text-warning" />
                  <h4 className="font-medium text-foreground">Respond Quickly</h4>
                  <p className="text-sm text-muted-foreground">
                    Review applications promptly to secure the best workers
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                  <Star className="h-5 w-5 text-accent" />
                  <h4 className="font-medium text-foreground">Rate Workers</h4>
                  <p className="text-sm text-muted-foreground">
                    Leave honest ratings to build trust in the community
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
