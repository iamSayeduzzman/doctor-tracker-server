import { z } from 'zod';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';

const doctorSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  specialization: z.string().min(2, 'Specialization is required'),
  hospital: z.string().min(2, 'Hospital is required'),
  phone: z.string().min(6, 'Valid phone is required'),
  email: z.string().email('Valid email is required')
});

export const createDoctor = async (req, res, next) => {
  try {
    const parsed = doctorSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.errors[0].message });
    }

    const doctor = await Doctor.create(parsed.data);
    res.status(201).json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
};

export const getDoctors = async (req, res, next) => {
  try {
    const { search, specialization, startDate, endDate, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
        { hospital: { $regex: search, $options: 'i' } }
      ];
    }

    if (specialization && specialization !== 'all') {
      query.specialization = { $regex: `^${specialization}$`, $options: 'i' };
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.max(1, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const [doctors, total] = await Promise.all([
      Doctor.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      Doctor.countDocuments(query)
    ]);

    // Attach patient count per doctor efficiently
    const doctorIds = doctors.map((d) => d._id);
    const patientCounts = await Patient.aggregate([
      { $match: { doctor: { $in: doctorIds } } },
      { $group: { _id: '$doctor', count: { $sum: 1 } } }
    ]);

    const countMap = Object.fromEntries(patientCounts.map((p) => [p._id.toString(), p.count]));
    const formattedDoctors = doctors.map((doc) => ({
      ...doc,
      patientCount: countMap[doc._id.toString()] || 0
    }));

    const paginationData = {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    };

    res.json({
      success: true,
      data: formattedDoctors,
      meta: paginationData,
      pagination: paginationData
    });
  } catch (error) {
    next(error);
  }
};

export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).lean();
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    const patients = await Patient.find({ doctor: doctor._id }).sort({ visitDate: -1 }).lean();
    res.json({ success: true, data: { doctor, patients } });
  } catch (error) {
    next(error);
  }
};

export const deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    await Patient.deleteMany({ doctor: doctor._id });
    await doctor.deleteOne();

    res.json({ success: true, message: 'Doctor and associated patients deleted' });
  } catch (error) {
    next(error);
  }
};