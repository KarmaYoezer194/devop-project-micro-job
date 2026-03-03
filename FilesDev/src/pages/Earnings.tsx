import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/dashboard/StatCard';
import { paymentApi, jobApi } from '@/lib/api';
import { Payment, Job } from '@/types';
import { useToast } from '@/hooks/use-toast';
import {
  DollarSign,
  CheckCircle,
  Clock,
  TrendingUp,
  Briefcase,
  Calendar,
  Loader2,
  CreditCard,
  User,
} from 'lucide-react';

export default function Earnings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingPaymentId, setProcessingPaymentId] = useState<string | null>(null);

  const isWorker = user?.role === 'worker';
  const isProvider = user?.role === 'provider';

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!user?.id) return;

        if (isWorker) {
          const workerPayments = await paymentApi.byWorker(user.id);
          setPayments(workerPayments);
        } else if (isProvider) {
          const providerJobs = await jobApi.provider(user.id);
          setJobs(providerJobs);
          const providerPayments = await paymentApi.byProvider(user.id);
          setPayments(providerPayments);
        }
      } catch (error: any) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load payment data',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id, isWorker, isProvider]);

  const handleProcessPayment = async (paymentId: string) => {
    setProcessingPaymentId(paymentId);
    try {
      await paymentApi.updateStatus(paymentId, 'completed');
      setPayments(prev => prev.map(p => 
        p.id === paymentId ? { ...p, status: 'completed' } : p
      ));
      toast({
        title: 'Payment Processed',
        description: 'The payment has been completed successfully.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to process payment',
        variant: 'destructive',
      });
    } finally {
      setProcessingPaymentId(null);
    }
  };

  const workerCompletedPayments = payments.filter((p) => p.workerId === user?.id && p.status === 'completed');
  const workerPendingPayments = payments.filter((p) => p.workerId === user?.id && p.status === 'pending');
  const totalEarnings = workerCompletedPayments.reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = workerPendingPayments.reduce((sum, p) => sum + p.amount, 0);

  const providerCompletedPayments = payments.filter((p) => p.providerId === user?.id && p.status === 'completed');
  const providerPendingPayments = payments.filter((p) => p.providerId === user?.id && p.status === 'pending');
  const totalPaid = providerCompletedPayments.reduce((sum, p) => sum + p.amount, 0);
  const pendingPaymentAmount = providerPendingPayments.reduce((sum, p) => sum + p.amount, 0);
  
  const completedJobs = jobs.filter((j) => j.status === 'completed');
  const inProgressJobs = jobs.filter((j) => j.status === 'in-progress');

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (isWorker) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">Earnings Dashboard</h1>
            <p className="text-muted-foreground">Track your income and payment history</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <StatCard icon={<DollarSign className="h-6 w-6" />} title="Total Earnings" value={`$${totalEarnings.toLocaleString()}`} subtitle="All time earnings" variant="success" />
            <StatCard icon={<Clock className="h-6 w-6" />} title="Pending Payments" value={`$${pendingAmount.toLocaleString()}`} subtitle={`${workerPendingPayments.length} pending`} variant="warning" />
            <StatCard icon={<CheckCircle className="h-6 w-6" />} title="Completed Jobs" value={workerCompletedPayments.length} subtitle="Jobs finished" variant="default" />
            <StatCard icon={<Briefcase className="h-6 w-6" />} title="In Progress" value={payments.filter(p => p.status === 'pending').length} subtitle="Current jobs" variant="accent" />
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-green-500" />Recent Payments</CardTitle>
                <CardDescription>Your latest completed payments</CardDescription>
              </CardHeader>
              <CardContent>
                {workerCompletedPayments.length > 0 ? (
                  <div className="space-y-4">
                    {workerCompletedPayments.map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border">
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{payment.jobTitle}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Calendar className="h-3.5 w-3.5" />{payment.paidAt ? new Date(payment.paidAt).toLocaleDateString() : '-'}</div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-green-600">+${payment.amount}</p>
                          <Badge variant="outline" className="text-green-600 border-green-300"><CheckCircle className="h-3 w-3 mr-1" />Paid</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">No payments yet</p>
                    <p className="text-sm text-muted-foreground">Complete jobs to start earning</p>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Clock className="h-5 w-5 text-yellow-500" />Pending Payments</CardTitle>
                <CardDescription>Payments awaiting completion</CardDescription>
              </CardHeader>
              <CardContent>
                {workerPendingPayments.length > 0 ? (
                  <div className="space-y-4">
                    {workerPendingPayments.map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between p-4 rounded-lg bg-yellow-50 border border-yellow-200">
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{payment.jobTitle}</p>
                          <p className="text-sm text-muted-foreground">Awaiting provider confirmation</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-foreground">${payment.amount}</p>
                          <Badge variant="secondary" className="text-yellow-600"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                    <p className="text-muted-foreground">All caught up!</p>
                    <p className="text-sm text-muted-foreground">No pending payments</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (isProvider) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">Payments Dashboard</h1>
            <p className="text-muted-foreground">Manage payments for your completed jobs</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <StatCard icon={<DollarSign className="h-6 w-6" />} title="Total Paid" value={`$${totalPaid.toLocaleString()}`} subtitle="All time payments" variant="default" />
            <StatCard icon={<CreditCard className="h-6 w-6" />} title="Pending Payments" value={`$${pendingPaymentAmount.toLocaleString()}`} subtitle={`${providerPendingPayments.length} to process`} variant="warning" />
            <StatCard icon={<CheckCircle className="h-6 w-6" />} title="Completed Jobs" value={completedJobs.length} subtitle="Jobs finished" variant="accent" />
            <StatCard icon={<Briefcase className="h-6 w-6" />} title="In Progress" value={inProgressJobs.length} subtitle="Active jobs" variant="default" />
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Clock className="h-5 w-5 text-yellow-500" />Payments to Process</CardTitle>
                <CardDescription>Complete these payments for your workers</CardDescription>
              </CardHeader>
              <CardContent>
                {providerPendingPayments.length > 0 ? (
                  <div className="space-y-4">
                    {providerPendingPayments.map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between p-4 rounded-lg bg-yellow-50 border border-yellow-200">
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{payment.jobTitle}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground"><User className="h-3.5 w-3.5" />Worker ID: {payment.workerId.substring(0, 8)}...</div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Calendar className="h-3.5 w-3.5" />Job completed</div>
                        </div>
                        <div className="text-right space-y-2">
                          <p className="text-lg font-bold text-foreground">${payment.amount}</p>
                          <Button size="sm" onClick={() => handleProcessPayment(payment.id)} disabled={processingPaymentId === payment.id} className="bg-green-600 hover:bg-green-700">
                            {processingPaymentId === payment.id ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <CreditCard className="h-4 w-4 mr-1.5" />}Pay Now
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                    <p className="text-muted-foreground">All caught up!</p>
                    <p className="text-sm text-muted-foreground">No pending payments to process</p>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-green-500" />Payment History</CardTitle>
                <CardDescription>Your completed payments to workers</CardDescription>
              </CardHeader>
              <CardContent>
                {providerCompletedPayments.length > 0 ? (
                  <div className="space-y-4">
                    {providerCompletedPayments.map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border">
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{payment.jobTitle}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground"><User className="h-3.5 w-3.5" />Worker ID: {payment.workerId.substring(0, 8)}...</div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Calendar className="h-3.5 w-3.5" />Paid on {payment.paidAt ? new Date(payment.paidAt).toLocaleDateString() : '-'}</div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-green-600">-${payment.amount}</p>
                          <Badge variant="outline" className="text-green-600 border-green-300"><CheckCircle className="h-3 w-3 mr-1" />Paid</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">No payments yet</p>
                    <p className="text-sm text-muted-foreground">Completed payments will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader><CardTitle>Jobs Overview</CardTitle><CardDescription>Summary of your job statuses and payments</CardDescription></CardHeader>
            <CardContent>
              {jobs.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead><tr className="border-b border-border"><th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Job Title</th><th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th><th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Worker</th><th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Payment</th></tr></thead>
                    <tbody>
                      {jobs.map((job) => (
                        <tr key={job.id} className="border-b border-border last:border-0">
                          <td className="py-3 px-4"><p className="font-medium text-foreground">{job.title}</p><p className="text-sm text-muted-foreground">{job.location}</p></td>
                          <td className="py-3 px-4"><Badge variant={job.status === 'completed' ? 'default' : job.status === 'in-progress' ? 'secondary' : 'outline'}>{job.status}</Badge></td>
                          <td className="py-3 px-4 text-muted-foreground">{job.workerName || '-'}</td>
                          <td className="py-3 px-4 text-right"><span className={`font-semibold ${job.status === 'completed' ? 'text-green-600' : 'text-foreground'}`}>${job.payment}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8"><Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-3" /><p className="text-muted-foreground">No jobs posted yet</p></div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return null;
}
