import { InvoiceService } from './invoice.service.js';
import { CustomerService } from './customer.service.js';

export const ReportService = {
  async getSummaryReport(query) {
    // Pass query directly to InvoiceService which handles MySQL filtering
    const filteredInvoices = await InvoiceService.getAll(query);
    const customers = await CustomerService.getAll();

    const totalRevenue = filteredInvoices.reduce((sum, inv) => sum + (inv.grandTotal || inv.amount || 0), 0);
    const paidInvoices = filteredInvoices.filter(i => i.status === 'Paid' || i.status === 'Completed').length;
    const pendingInvoices = filteredInvoices.filter(i => i.status === 'Pending').length;
    const cancelledInvoices = filteredInvoices.filter(i => i.status === 'Cancelled').length;

    // Subscription metrics based on Customer field
    const subCustomers = customers.filter(c => c.subscription === 'Yes');

    // Aggregate by day of week for the graph
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const revenueByDay = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    
    filteredInvoices.forEach(inv => {
      const invDateStr = inv.invoiceDate || inv.date || inv.createdAt;
      if (invDateStr) {
        const invDate = new Date(invDateStr);
        if (!isNaN(invDate.getTime())) {
          const dayName = days[invDate.getDay()];
          revenueByDay[dayName] += (inv.grandTotal || inv.amount || 0);
        }
      }
    });

    const revenueGraphData = Object.keys(revenueByDay).map(day => ({
      name: day,
      revenue: revenueByDay[day]
    }));

    return {
      totalRevenue,
      totalInvoices: filteredInvoices.length,
      paidInvoices,
      pendingInvoices,
      cancelledInvoices,
      totalCustomers: customers.length,
      subscriptionMembers: {
        total: subCustomers.length,
        active: subCustomers.length, // Assumed active if they are marked 'Yes'
        expired: 0
      },
      revenueGraphData
    };
  },

  async getDashboardStats() {
    const summary = await this.getSummaryReport({});
    const invoices = await InvoiceService.getAll();
    
    // Recent invoices (top 5)
    const recentInvoices = invoices.slice(0, 5);

    return {
      ...summary,
      recentInvoices
    };
  }
};
