import { ReportService } from '../services/report.service.js';
import { sendSuccess } from '../utils/responseFormatter.js';

export const getSummary = async (req, res) => {
  const data = await ReportService.getSummaryReport(req.query);
  sendSuccess(res, 200, 'Summary report retrieved', data);
};
