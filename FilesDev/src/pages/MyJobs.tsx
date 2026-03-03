import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { jobApi, applicationApi } from '@/lib/api';
import { Job, Application } from '@/types';
import { useToast } from '@/hooks/use-toast';
import {
  Briefcase,
  Clock,
  CheckCircle,
  XCircle,
  Users,
  Eye,
  Plus,
  Loader2,
  AlertCircle,
  MapPin,
  DollarSign,
  Calendar,
} from 'lucide-react';

export default function MyJobs() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingJobId, setProcessingJobId] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!user?.id) return;

        // Fetch provider's jobs
        const providerJobs = await jobApi.provider(user.id);
        setJobs(providerJobs);

        // Fetch applications for all jobs
        const allApps: Application[] = [];
        for (const job of providerJobs) {
          const jobApps = await applicationApi.byJob(job.id);
          allApps.push(...jobApps);
        }
        setApplications(allApps);
      } catch (error: any) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load jobs',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id]);

  const statusConfig = {
    open: {
      label: 'Open',
      variant: 'default' as const,
      icon: Briefcase,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    'in-progress': {
      label: 'In Progress',
      variant: 'secondary' as const,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    completed: {
      label: 'Completed',
      variant: 'default' as const,
      icon: CheckCircle,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    cancelled: {
      label: 'Cancelled',
      variant: 'destructive' as const,
      icon: XCircle,
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
    },
  };

  const handleCompleteJob = async (jobId: string) => {
    setProcessingJobId(jobId);
    try {
      await jobApi.update(jobId, { status: 'completed' });
      
      // Update local state
      setJobs(prev => prev.map(job => 
        job.id === jobId ? { ...job, status: 'completed' } : job
      ));
      
      toast({
        title: 'Job Completed',
        description: 'The job has been marked as completed.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to complete job',
        variant: 'destructive',
      });
    } finally {
      setProcessingJobId(null);
    }
  };

  const handleCancelJob = async (jobId: string) => {
    setProcessingJobId(jobId);
    try {
      await jobApi.update(jobId, { status: 'cancelled' });
      
      // Update local state
      setJobs(prev => prev.map(job => 
        job.id === jobId ? { ...job, status: 'cancelled' } : job
      ));
      
      toast({
        title: 'Job Cancelled',
        description: 'The job has been cancelled.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to cancel job',
        variant: 'destructive',
      });
    } finally {
      setProcessingJobId(null);
    }
  };

  const getApplicationsForJob = (jobId: string) => {
    return applications.filter(app => app.jobId === jobId);
  };

  const getPendingApplicationsCount = (jobId: string) => {
    return getApplicationsForJob(jobId).filter(app => app.status === 'pending').length;
  };

  const getAcceptedWorker = (jobId: string) => {
    const acceptedApp = getApplicationsForJob(jobId).find(app => app.status === 'accepted');
    return acceptedApp;
  };

  const JobCard = ({ job }: { job: Job }) => {
    const status = statusConfig[job.status];
    const StatusIcon = status.icon;
    const pendingCount = getPendingApplicationsCount(job.id);
    const acceptedWorker = getAcceptedWorker(job.id);

    return (
      <Card className="hover:shadow-soft transition-shadow">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            {/* Job Info */}
            <div className="flex-1 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-lg text-foreground">{job.title}</h3>
                  <p className="text-muted-foreground text-sm mt-1">{job.description}</p>
                </div>
                <Badge variant={status.variant} className="gap-1.5 shrink-0">
                  <StatusIcon className="h-3.5 w-3.5" />
                  {status.label}
                </Badge>
              </div>

              {/* Job Details */}
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {job.location}
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  ${job.payment}
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Posted {new Date(job.createdAt).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  {getApplicationsForJob(job.id).length} applications
                  {pendingCount > 0 && (
                    <span className="text-warning font-medium">({pendingCount} pending)</span>
                  )}
                </div>
              </div>

              {/* Worker Info (if accepted) */}
              {acceptedWorker && (
                <div className={`p-3 rounded-lg ${status.bgColor}`}>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-background flex items-center justify-center">
                      <span className="text-sm font-semibold">
                        {acceptedWorker.workerName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Assigned to: {acceptedWorker.workerName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Accepted on {new Date(acceptedWorker.appliedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2 lg:flex-col lg:items-end">
              <Button variant="outline" size="sm" asChild>
                <Link to={`/dashboard/jobs/${job.id}`}>
                  <Eye className="h-4 w-4 mr-1.5" />
                  View Details
                </Link>
              </Button>

              {job.status === 'open' && pendingCount > 0 && (
                <Button variant="accent" size="sm" asChild>
                  <Link to="/dashboard/applications">
                    <Users className="h-4 w-4 mr-1.5" />
                    Review ({pendingCount})
                  </Link>
                </Button>
              )}

              {job.status === 'in-progress' && (
                <Button
                  size="sm"
                  onClick={() => handleCompleteJob(job.id)}
                  disabled={processingJobId === job.id}
                  className="bg-success hover:bg-success/90"
                >n                  {processingJobId === job.id ? (
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4 mr-1.5" />
                  )}
                  Mark Complete
                </Button>
              )}

              {(job.status === 'open' || job.status === 'in-progress') && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleCancelJob(job.id)}
                  disabled={processingJobId === job.id}
                >
                  {processingJobId === job.id ? (
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  ) : (
                    <XCircle className="h-4 w-4 mr-1.5" />
                  )}
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const filteredJobs = (status: string) => {
    if (status === 'all') return jobs;
    return jobs.filter(job => job.status === status);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            My Jobs
          </h1>
          <p className="text-muted-foreground">
            Manage and track all your posted jobs
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {jobs.filter(j => j.status === 'open').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Open Jobs</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {jobs.filter(j => j.status === 'in-progress').length}
                  </p>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {jobs.filter(j => j.status === 'completed').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                  <Users className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {applications.filter(a => a.status === 'pending').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Pending Apps</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Jobs Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="all">
              All ({jobs.length})
            </TabsTrigger>
            <TabsTrigger value="open">
              Open ({jobs.filter(j => j.status === 'open').length})
            </TabsTrigger>
            <TabsTrigger value="in-progress">
              In Progress ({jobs.filter(j => j.status === 'in-progress').length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({jobs.filter(j => j.status === 'completed').length})
            </TabsTrigger>
            <TabsTrigger value="cancelled">
              Cancelled ({jobs.filter(j => j.status === 'cancelled').length})
            </TabsTrigger>
          </TabsList>

          {['all', 'open', 'in-progress', 'completed', 'cancelled'].map((status) => (
            <TabsContent key={status} value={status} className="space-y-4">
              {filteredJobs(status).length > 0 ? (
                filteredJobs(status).map(job => <JobCard key={job.id} job={job} />)
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      No {status === 'all' ? '' : status} jobs
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {status === 'all'
                        ? "You haven't posted any jobs yet."
                        : `You don't have any ${status} jobs.`}
                    </p>
                    <Button variant="accent" asChild>
                      <Link to="/dashboard/post-job">
                        <Plus className="h-4 w-4 mr-2" />
                        Post a Job
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
