import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0 },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    phone: { type: String, required: true, trim: true },
    condition: { type: String, required: true, trim: true },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true
    },
    visitDate: { type: Date, default: Date.now },
    notes: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

// Performance Optimization Indexes
patientSchema.index({ doctor: 1, visitDate: -1 });
patientSchema.index({ condition: 1, visitDate: -1 });
patientSchema.index({ visitDate: -1 });
patientSchema.index({ name: 'text', phone: 'text', condition: 'text' });

export default mongoose.model('Patient', patientSchema);