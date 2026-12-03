import ProcurementCenter from '../models/ProcurementCenter.js';

export const getCenters = async (req, res) => {
  try {
    const filters = {};
    if (req.query.status) filters.status = req.query.status;
    
    // For demo purposes, we will populate cropsAccepted if available
    const centers = await ProcurementCenter.find(filters).populate('cropsAccepted', 'name localName');
    res.json(centers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching centres', error: error.message });
  }
};

export const getCenterById = async (req, res) => {
  try {
    const center = await ProcurementCenter.findById(req.params.id).populate('cropsAccepted', 'name localName');
    if (!center) {
      return res.status(404).json({ message: 'Centre not found' });
    }
    res.json(center);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching centre', error: error.message });
  }
};

// Admin only routes
export const createCenter = async (req, res) => {
  try {
    const center = await ProcurementCenter.create(req.body);
    res.status(201).json(center);
  } catch (error) {
    res.status(400).json({ message: 'Error creating centre', error: error.message });
  }
};

export const updateCenter = async (req, res) => {
  try {
    const center = await ProcurementCenter.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!center) {
      return res.status(404).json({ message: 'Centre not found' });
    }
    res.json(center);
  } catch (error) {
    res.status(400).json({ message: 'Error updating centre', error: error.message });
  }
};
