import { useAuth } from '@/context/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/dashboard/StatCard';
import { mockJobs, mockPayments } from '@/data/mockData';
import {
  DollarSign,
  CheckCircle,
  Clock,
  TrendingUp,
  Briefcase,
  Calendar,
} from 'lucide-react';

export default function Earnings() {
  const { user } = useAuth();

  // Calculate earnings data
  const workerPayments = mockPayments.filter((p) => p.workerId === user?.id);
  const completedPayments = workerPayments.filter((p) => p.status === 'completed');
  const pendingPayments = workerPayments.filter((p) => p.status === 'pending');
  
  const totalEarnings = completedPayments.reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = pendingPayments.reduce((sum, p) => sum + p.amount, 0);
  
  const completedJobs = mockJobs.filter(
    (j) => j.workerId === user?.id && j.status === 'completed'
  );
  const inProgressJobs = mockJobs.filter(
    (j) => j.workerId === user?.id && j.status === 'in-progress'
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Earnings Dashboard
          </h1>
          <p className="text-muted-foreground">
            Track your income and payment history
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <StatCard
            icon={<DollarSign className="h-6 w-6" />}
            title="Total Earnings"
            value={`$${totalEarnings.toLocaleString()}`}
            subtitle="All time earnings"
            variant="success"
          />
          <StatCard
            icon={<Clock className="h-6 w-6" />}
            title="Pending Payments"
            value={`$${pendingAmount.toLocaleString()}`}
            subtitle={`${pendingPayments.length} pending`}
            variant="warning"
          />
          <StatCard
            icon={<CheckCircle className="h-6 w-6" />}
            title="Completed Jobs"
            value={completedJobs.length}
            subtitle="Jobs finished"
            variant="default"
          />
          <StatCard
            icon={<Briefcase className="h-6 w-6" />}
            title="In Progress"
            value={inProgressJobs.length}
            subtitle="Current jobs"
            variant="accent"
          />
        </div>

        {/* Earnings Summary */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Payments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-success" />
                Recent Payments
              </CardTitle>
              <CardDescription>
                Your latest completed payments
              </CardDescription>
            </CardHeader>
            <CardContent>
              {completedPayments.length > 0 ? (
                <div className="space-y-4">
                  {completedPayments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border"
                    >
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">
                          {payment.jobTitle}
                        </p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          {payment.paidAt?.toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-success">
                          +${payment.amount}
                        </p>
                        <Badge variant="outline" className="text-success border-success/30">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Paid
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No payments yet</p>
                  <p className="text-sm text-muted-foreground">
                    Complete jobs to start earning
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending Payments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-warning" />
                Pending Payments
              </CardTitle>
              <CardDescription>
                Payments awaiting completion
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingPayments.length > 0 ? (
                <div className="space-y-4">
                  {pendingPayments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-warning/5 border border-warning/20"
                    >
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">
                          {payment.jobTitle}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Awaiting provider confirmation
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-foreground">
                          ${payment.amount}
                        </p>
                        <Badge variant="secondary" className="text-warning">
                          <Clock className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-success mx-auto mb-3" />
                  <p className="text-muted-foreground">All caught up!</p>
                  <p className="text-sm text-muted-foreground">
                    No pending payments
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Completed Jobs History */}
        <Card>
          <CardHeader>
            <CardTitle>Completed Jobs History</CardTitle>
            <CardDescription>
              All jobs you've successfully completed
            </CardDescription>
          </CardHeader>
          <CardContent>
            {completedJobs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                        Job Title
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                        Category
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                        Provider
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                        Payment
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {completedJobs.map((job) => (
                      <tr key={job.id} className="border-b border-border last:border-0">
                        <td className="py-3 px-4">
                          <p className="font-medium text-foreground">{job.title}</p>
                          <p className="text-sm text-muted-foreground">{job.location}</p>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline">{job.category}</Badge>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {job.providerName}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="font-semibold text-success">
                            ${job.payment}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No completed jobs yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
