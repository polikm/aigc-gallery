import { Router } from 'express';
import { getStats } from '../services/statsService.js';
import { getTotalViews, getTopViewedWorks, getViewsByDate } from '../services/viewService.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json(getStats());
});

router.get('/views', (_req, res) => {
  res.json({
    totalViews: getTotalViews(),
    topWorks: getTopViewedWorks(5),
    dailyViews: getViewsByDate(7),
  });
});

export default router;
