import { ReportService } from '../services/report.service.js';
import { sendSuccess } from '../utils/responseFormatter.js';

export const getDashboardStats = async (req, res) => {
  const data = await ReportService.getDashboardStats();
  sendSuccess(res, 200, 'Dashboard stats retrieved', data);
};
