import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalDoctors, totalPatients, patientsPerDoctor, dateStats, conditionStats] = await Promise.all([
      Doctor.countDocuments(),
      Patient.countDocuments(),
      // Patients per doctor aggregation
      Patient.aggregate([
        { $group: { _id: '$doctor', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'doctors',
            localField: '_id',
            foreignField: '_id',
            as: 'doctorInfo'
          }
        },
        { $unwind: '$doctorInfo' },
        {
          $project: {
            _id: 0,
            doctorId: '$_id',
            name: '$doctorInfo.name',
            specialization: '$doctorInfo.specialization',
            patients: '$count'
          }
        },
        { $sort: { patients: -1 } },
        { $limit: 8 }
      ]),
      // Date-based patient visit statistics (last 14 days / grouped by date)
      Patient.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$visitDate' } },
            patients: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 14 },
        { $project: { _id: 0, date: '$_id', patients: 1 } }
      ]),
      // Condition distribution
      Patient.aggregate([
        { $group: { _id: '$condition', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
        { $project: { _id: 0, condition: '$_id', count: 1 } }
      ])
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalDoctors,
          totalPatients,
          avgPatientsPerDoctor: totalDoctors > 0 ? +(totalPatients / totalDoctors).toFixed(1) : 0
        },
        patientsPerDoctor,
        dateStats,
        conditionStats
      }
    });
  } catch (error) {
    next(error);
  }
};