import { z } from 'zod';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';

const patientSchema = z.object({
  name: z.string().min(2, 'Patient name is required'),
  age: z.coerce.number().min(0, 'Valid age is required'),
  gender: z.enum(['Male', 'Female', 'Other']),
  phone: z.string().min(6, 'Phone is required'),
  condition: z.string().min(2, 'Condition is required'),
  doctor: z.string().min(1, 'Doctor ID is required'),
  visitDate: z.string().optional(),
  notes: z.string().optional()
});

export const createPatient = async (req, res, next) => {
  try {
    const parsed = patientSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.errors[0].message });
    }

    const doctorExists = await Doctor.findById(parsed.data.doctor);
    if (!doctorExists) {
      return res.status(404).json({ success: false, message: 'Assigned doctor not found' });
    }

    const patient = await Patient.create({
      ...parsed.data,
      visitDate: parsed.data.visitDate ? new Date(parsed.data.visitDate) : new Date()
    });

    const populated = await patient.populate('doctor', 'name specialization hospital');
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

export const getPatients = async (req, res, next) => {
  try {
    const { search, condition, doctorId, startDate, endDate, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { condition: { $regex: search, $options: 'i' } }
      ];
    }

    if (condition && condition !== 'all') {
      query.condition = { $regex: `^${condition}$`, $options: 'i' };
    }

    if (doctorId && doctorId !== 'all') {
      query.doctor = doctorId;
    }

    if (startDate || endDate) {
      query.visitDate = {};
      if (startDate) query.visitDate.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.visitDate.$lte = end;
      }
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.max(1, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const [patients, total] = await Promise.all([
      Patient.find(query)
        .populate('doctor', 'name specialization hospital')
        .sort({ visitDate: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Patient.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: patients,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updatePatient = async (req, res, next) => {
  try {
    const parsed = patientSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.errors[0].message });
    }

    const updated = await Patient.findByIdAndUpdate(req.params.id, parsed.data, {
      new: true,
      runValidators: true
    }).populate('doctor', 'name specialization hospital');

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

export const deletePatient = async (req, res, next) => {
  try {
    const deleted = await Patient.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }
    res.json({ success: true, message: 'Patient deleted successfully' });
  } catch (error) {
    next(error);
  }
};