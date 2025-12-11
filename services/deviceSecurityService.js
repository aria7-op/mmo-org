import DeviceSecurityModel from '../models/deviceSecurityModel.js';

const BLOCK_DURATIONS = {
  LOW: 3 * 24 * 60 * 60 * 1000, // 3 days
  MEDIUM: 7 * 24 * 60 * 60 * 1000, // 7 days
  HIGH: 30 * 24 * 60 * 60 * 1000, // 30 days
};

const CRITICAL_ATTACKS = new Set([
  'COMMAND_INJECTION',
  'AUTH_BYPASS',
  'UNAUTHORIZED_ACCESS',
 'PATH_TRAVERSAL',
  'NOSQL_INJECTION',
  'SQL_INJECTION',
  'DNS_SPOOFING',
  'BLOCKED_IP_ACCESS',
  'MALICIOUS_PATTERN',
  'FILE_UPLOAD_ATTACK',
]);

const normalizeAttackTypes = (attackType) => {
  if (!attackType) return [];
  if (Array.isArray(attackType)) {
    return attackType.map((type) => String(type || '').toUpperCase());
  }
  return [String(attackType || '').toUpperCase()];
};

const determineSeverity = (attackTypes, baseSeverity = 'MEDIUM') => {
  const upper = attackTypes || [];
  if (upper.some((type) => CRITICAL_ATTACKS.has(type))) {
    return 'CRITICAL';
  }
  if (baseSeverity === 'HIGH') {
    return 'HIGH';
  }
  if (baseSeverity === 'LOW') {
    return 'LOW';
  }
  return 'MEDIUM';
};

export const registerDeviceRequest = async ({
  deviceId,
  hardwareSerial,
  browserFingerprint,
  deviceModel,
  deviceSerial,
  ip,
  userAgent,
}) => {
  const now = new Date();
  let device = await DeviceSecurityModel.findOne({ deviceId, hardwareSerial });

  if (!device) {
    device = new DeviceSecurityModel({
      deviceId,
      hardwareSerial,
      browserFingerprint,
      deviceModel,
      deviceSerial: deviceSerial || 'Not provided',
      userAgent,
      firstSeenAt: now,
      lastSeenAt: now,
      firstSeenIp: ip,
      lastIp: ip,
      ipHistory: ip ? [ip] : [],
      totalRequests: 1,
    });
  } else {
    device.deviceModel = deviceModel || device.deviceModel;
    device.browserFingerprint = browserFingerprint || device.browserFingerprint;
    device.deviceSerial = deviceSerial || device.deviceSerial;
    device.userAgent = userAgent || device.userAgent;
    device.lastSeenAt = now;
    device.lastIp = ip || device.lastIp;
    device.totalRequests = (device.totalRequests || 0) + 1;
    if (ip) {
      device.ipHistory = device.ipHistory || [];
      if (!device.ipHistory.includes(ip)) {
        device.ipHistory.push(ip);
        if (device.ipHistory.length > 50) {
          device.ipHistory.shift();
        }
      }
    }
  }

  await device.save();
  return device;
};

export const shouldBlockDevice = async (device) => {
  if (!device) {
    return { blocked: false };
  }

  const now = new Date();

  if (device.status === 'PERM_BLOCK') {
    return {
      blocked: true,
      reason: device.blockedReason || 'Device permanently blocked due to critical security violations.',
      until: null,
    };
  }

  if (device.status === 'TEMP_BLOCK') {
    if (device.blockedUntil && device.blockedUntil > now) {
      return {
        blocked: true,
        reason: device.blockedReason || 'Device temporarily blocked due to suspicious activity.',
        until: device.blockedUntil,
      };
    }

    // Block expired -> downgrade status
    device.status = 'MONITOR';
    device.blockedReason = null;
    device.blockedUntil = null;
    await device.save();
  }

  return { blocked: false };
};

const applyBlockLogic = (device, severity, attackTypes) => {
  const now = new Date();
  if (severity === 'CRITICAL') {
    device.status = 'PERM_BLOCK';
    device.blockedUntil = null;
    device.blockedReason = `Critical attack detected (${attackTypes.join(', ')})`;
    device.threatLevel = 'CRITICAL';
    return;
  }

  if (severity === 'HIGH') {
    device.status = 'TEMP_BLOCK';
    device.threatLevel = 'HIGH';
    device.blockedUntil = new Date(now.getTime() + BLOCK_DURATIONS.HIGH);
    device.blockedReason = `Severe suspicious activity detected (${attackTypes.join(', ')})`;
    return;
  }

  if (severity === 'MEDIUM') {
    device.status = 'TEMP_BLOCK';
    device.threatLevel = 'MEDIUM';
    device.blockedUntil = new Date(now.getTime() + BLOCK_DURATIONS.MEDIUM);
    device.blockedReason = `Suspicious activity detected (${attackTypes.join(', ')})`;
    return;
  }

  device.status = 'TEMP_BLOCK';
  device.threatLevel = 'LOW';
  device.blockedUntil = new Date(now.getTime() + BLOCK_DURATIONS.LOW);
  device.blockedReason = 'Device temporarily blocked due to minor suspicious activity.';
};

export const recordDeviceThreatEvent = async (req, logEntry) => {
  try {
    const fingerprint = req?.deviceFingerprint;
    if (!fingerprint?.deviceId || !fingerprint?.hardwareSerial) {
      return;
    }

    const device = await DeviceSecurityModel.findOne({
      deviceId: fingerprint.deviceId,
      hardwareSerial: fingerprint.hardwareSerial,
    });

    if (!device) {
      return;
    }

    const attackTypes = normalizeAttackTypes(logEntry.attackType);
    const severity = determineSeverity(attackTypes, logEntry.severity);
    const now = new Date();

    device.maliciousRequests = (device.maliciousRequests || 0) + 1;
    device.suspiciousEvents = device.suspiciousEvents || [];
    device.suspiciousEvents.push({
      timestamp: now,
      attackType: attackTypes,
      severity,
      path: logEntry.path,
      message: logEntry.details?.message || '',
      details: logEntry.details || {},
    });

    if (device.suspiciousEvents.length > 200) {
      device.suspiciousEvents.shift();
    }

    applyBlockLogic(device, severity, attackTypes);

    await device.save();
  } catch (error) {
    console.error('Failed to record device threat event:', error);
  }
};

