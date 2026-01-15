import mongoose from 'mongoose';

const suspiciousEventSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    attackType: [{ type: String }],
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'MEDIUM',
    },
    path: String,
    message: String,
    details: mongoose.Schema.Types.Mixed,
  },
  { _id: false }
);

const deviceSecuritySchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true, index: true },
    hardwareSerial: { type: String, required: true }, // index removed to avoid duplicate with schema.index
    browserFingerprint: { type: String, required: true },
    deviceModel: { type: String, default: 'Unknown' },
    deviceSerial: { type: String, default: 'Not provided' },
    userAgent: { type: String },
    firstSeenAt: { type: Date, default: Date.now },
    lastSeenAt: { type: Date, default: Date.now },
    firstSeenIp: { type: String },
    lastIp: { type: String },
    ipHistory: { type: [String], default: [] },
    totalRequests: { type: Number, default: 0 },
    maliciousRequests: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['TRUSTED', 'MONITOR', 'TEMP_BLOCK', 'PERM_BLOCK'],
      default: 'TRUSTED',
    },
    threatLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'LOW',
    },
    blockedUntil: { type: Date, default: null },
    blockedReason: { type: String },
    blockedBySystem: { type: Boolean, default: true },
    suspiciousEvents: { type: [suspiciousEventSchema], default: [] },
  },
  { timestamps: true }
);

deviceSecuritySchema.index({ deviceId: 1, hardwareSerial: 1 }, { unique: true });
deviceSecuritySchema.index({ hardwareSerial: 1 });
deviceSecuritySchema.index({ status: 1, blockedUntil: 1 });

const DeviceSecurityModel = mongoose.model('DeviceSecurity', deviceSecuritySchema);

export default DeviceSecurityModel;

