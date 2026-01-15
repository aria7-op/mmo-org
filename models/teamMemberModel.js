import mongoose from 'mongoose';

const ALLOWED_POSITIONS = {
  en: ['Board Member', 'Executive Director', 'Program Manager', 'Finance Manager', 'Operations Manager', 'Communication Manager', 'Field Coordinator', 'Other'],
  per: ['عضو هیئت مدیره', 'مدیر اجرایی', 'مدیر برنامه', 'مدیر مالی', 'مدیر عملیاتی', 'مدیر ارتباطات', 'هماهنگ کننده میدانی', 'سایر'],
  ps: ['د هیئت مدیرې غړی', 'اجرایوي مدیر', 'د پروګرام مدیر', 'د مالي چارو مدیر', 'عملیاتي مدیر', 'د اړیکو مدیر', 'د ساحې هماهنگ کوونکی', 'نور']
};

const ALLOWED_DEPARTMENTS = {
  en: ['Board', 'Executive Office', 'Programs', 'Finance', 'Operations', 'Communications', 'Field', 'Other'],
  per: ['هیئت مدیره', 'دفتر اجرایی', 'برنامه‌ها', 'مالی', 'عملیات', 'ارتباطات', 'میدان', 'سایر'],
  ps: ['هیئت مدیره', 'اجراییه دفتر', 'پروګرامونه', 'مالیه', 'عملیات', 'اړیکې', 'میدان', 'نور']
};

const ALLOWED_ROLES = ['Board', 'Executive', 'Management', 'Staff', 'Volunteer'];

function softEnumPositionValidator(lang) {
  return function (v) {
    if (!v || typeof v !== 'string') return true;
    const allowed = ALLOWED_POSITIONS[lang] || [];
    if (!allowed.includes(v.trim())) {
      console.warn(`[TeamMember] position.${lang} uses non-standard value: "${v}" (allowed: ${allowed.join(', ')})`);
    }
    return true;
  };
}

function softEnumDepartmentValidator(lang) {
  return function (v) {
    if (!v || typeof v !== 'string') return true;
    const allowed = ALLOWED_DEPARTMENTS[lang] || [];
    if (!allowed.includes(v.trim())) {
      console.warn(`[TeamMember] department.${lang} uses non-standard value: "${v}" (allowed: ${allowed.join(', ')})`);
    }
    return true;
  };
}

function softEnumRoleValidator(v) {
  if (!v || typeof v !== 'string') return true;
  if (!ALLOWED_ROLES.includes(v.trim())) {
    console.warn(`[TeamMember] role uses non-standard value: "${v}" (allowed: ${ALLOWED_ROLES.join(', ')})`);
  }
  return true;
}

const teamMemberSchema = new mongoose.Schema({
  name: {
    en: { type: String, required: false, trim: true },
    per: { type: String, trim: true },
    ps: { type: String, trim: true }
  },
  position: {
    en: { type: String, required: false, trim: true, default: 'Other', validate: { validator: softEnumPositionValidator('en') } },
    per: { type: String, trim: true, default: 'سایر', validate: { validator: softEnumPositionValidator('per') } },
    ps: { type: String, trim: true, default: 'نور', validate: { validator: softEnumPositionValidator('ps') } }
  },
  role: {
    type: String,
    default: 'Staff',
    validate: { validator: softEnumRoleValidator }
  },
  department: {
    en: { type: String, required: false, trim: true, validate: { validator: softEnumDepartmentValidator('en') } },
    per: { type: String, trim: true, validate: { validator: softEnumDepartmentValidator('per') } },
    ps: { type: String, trim: true, validate: { validator: softEnumDepartmentValidator('ps') } }
  },
  unit: {
    en: { type: String, trim: true },
    per: { type: String, trim: true },
    ps: { type: String, trim: true }
  },
  tenure: {
    startDate: { type: Date },
    endDate: { type: Date, required: false }
  },
  email: { type: String, required: false, trim: true, lowercase: true },
  phone: { type: String, required: false, trim: true },
  bio: {
    en: { type: String, trim: true },
    per: { type: String, trim: true },
    ps: { type: String, trim: true }
  },
  image: { url: String, filename: String, originalName: String, size: Number, mimetype: String },
  imageUrl: { type: String, trim: true },
  heroImage: { type: String, required: false },
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 1 },
  active: { type: Boolean, default: true },
  status: { type: String, enum: ['Draft', 'Published', 'Archived'], default: 'Draft' }
}, { timestamps: true });

// Indexes
teamMemberSchema.index({ department: 1, active: 1 });
teamMemberSchema.index({ featured: 1, order: 1 });
teamMemberSchema.index({ name: 'text', position: 'text', department: 'text' });

const teamMemberModel = mongoose.model('ngo_team_members', teamMemberSchema);
export default teamMemberModel;
