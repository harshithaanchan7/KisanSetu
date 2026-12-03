import ProcurementSchedule from '../models/ProcurementSchedule.js';

export const getSchedules = async (req, res) => {
  try {
    const filters = {};
    if (req.query.center) filters.center = req.query.center;
    if (req.query.crop) filters.crop = req.query.crop;
    if (req.query.date) {
      const date = new Date(req.query.date);
      filters.date = {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lt: new Date(date.setHours(23, 59, 59, 999))
      };
    }
    
    const schedules = await ProcurementSchedule.find(filters)
      .populate('center', 'name address status')
      .populate('crop', 'name');
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching schedules', error: error.message });
  }
};

export const createSchedule = async (req, res) => {
  try {
    const schedule = await ProcurementSchedule.create(req.body);
    res.status(201).json(schedule);
  } catch (error) {
    res.status(400).json({ message: 'Error creating schedule', error: error.message });
  }
};
