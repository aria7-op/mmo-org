import OrganizationProfile from '../models/organizationProfileModel.js';
import TeamMember from '../models/teamMemberModel.js';

// Helpers to align admin (en, dr, ps) to model (en, per, ps)
const trim = (v) => (v === undefined || v === null ? '' : String(v).trim());
const mapLangFromAdmin = (src, { minEn = 0 } = {}) => {
  // Admin may send { en, dr, ps } OR { en, per, ps }. Model expects { en, per, ps }.
  const out = { en: '', per: '', ps: '' };
  if (src && typeof src === 'object') {
    const en = trim(src.en);
    const perOrDr = trim(src.per !== undefined ? src.per : src.dr);
    const ps = trim(src.ps);
    if (en.length >= minEn) out.en = en; else out.en = '';
    if (perOrDr) out.per = perOrDr;
    if (ps) out.ps = ps;
  } else {
    const val = trim(src);
    if (val.length >= minEn) out.en = val;
  }
  return out;
};

// Build payload compatible with OrganizationProfile model from admin form
const buildOrgProfileFromAdmin = (data) => {
  const payload = {};
  // Organization name (supports both name and organizationName)
  if (data?.name !== undefined || data?.organizationName !== undefined) {
    payload.organizationName = mapLangFromAdmin(data.organizationName !== undefined ? data.organizationName : data.name);
  }
  // Profile/description (supports both description and profile)
  if (data?.description !== undefined || data?.profile !== undefined) {
    const profSrc = data.profile !== undefined ? data.profile : data.description;
    const profile = mapLangFromAdmin(profSrc, { minEn: 1 });
    if (!profile.en || profile.en.length === 0) {
      profile.en = 'Organization profile';
    }
    payload.profile = profile;
  }
  if (data?.address !== undefined) {
    payload.address = mapLangFromAdmin(data.address);
  }
  if (data?.registeredWith !== undefined) {
    payload.registeredWith = mapLangFromAdmin(data.registeredWith);
  }
  if (data?.registrationNumber !== undefined) {
    payload.registrationNumber = String(data.registrationNumber);
  }
  if (data?.registrationDate !== undefined) {
    payload.registrationDate = new Date(data.registrationDate);
  }
  // approach/structure/history
  if (data?.approach !== undefined) {
    payload.approach = mapLangFromAdmin(data.approach);
  }
  if (data?.structure !== undefined) {
    payload.structure = mapLangFromAdmin(data.structure);
  }
  if (data?.history !== undefined) {
    payload.history = mapLangFromAdmin(data.history);
  }
  // Mission, Vision, Summary
  if (data?.mission !== undefined) {
    payload.mission = mapLangFromAdmin(data.mission);
  }
  if (data?.vision !== undefined) {
    payload.vision = mapLangFromAdmin(data.vision);
  }
  if (data?.summary !== undefined) {
    payload.summary = mapLangFromAdmin(data.summary);
  }
  // strategicUnits optional array
  if (Array.isArray(data?.strategicUnits)) {
    payload.strategicUnits = data.strategicUnits.map((u) => ({
      name: mapLangFromAdmin(u?.name || {}),
      description: mapLangFromAdmin(u?.description || {}),
    }));
  }
  return payload;
};

export const getOrganizationProfile = async (req, res) => {
    try {
        const profile = await OrganizationProfile.findOne().sort({ _id: -1 });
        res.status(200).json({ success: true, data: profile });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch organization profile' });
    }
};

export const createOrganizationProfile = async (req, res) => {
    try {
        const data = (req.body && typeof req.body === 'object' && !('data' in req.body))
          ? req.body
          : JSON.parse(req.body.data || '{}');
        const payload = buildOrgProfileFromAdmin(data);
        // Ensure required profile.en exists even if description omitted
        if (!payload.profile || !payload.profile.en || payload.profile.en.trim().length === 0) {
            payload.profile = { en: 'Organization profile', per: payload.profile?.per || '', ps: payload.profile?.ps || '' };
        }
        const profile = new OrganizationProfile(payload);
        await profile.save();
        res.status(201).json({ success: true, data: profile });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create organization profile', error: error.message });
    }
};

export const updateOrganizationProfile = async (req, res) => {
    const startedAt = Date.now();
    console.log('[OrgProfile] UPDATE by id invoked', { path: req.originalUrl, method: req.method, id: req.params?.id });
    try {
        const data = (req.body && typeof req.body === 'object' && !('data' in req.body))
          ? req.body
          : JSON.parse(req.body.data || '{}');
        const payload = buildOrgProfileFromAdmin(data);
        const profile = await OrganizationProfile.findByIdAndUpdate(req.params.id, payload, { new: true });
        if (!profile) return res.status(404).json({ success: false, message: 'Organization profile not found' });
        res.status(200).json({ success: true, data: profile });
    } catch (error) {
        console.error('[OrgProfile] UPDATE by id error', { message: error.message, stack: error.stack });
        res.status(500).json({ success: false, message: 'Failed to update organization profile', error: error.message });
    }
};

export const deleteOrganizationProfile = async (req, res) => {
    try {
        const profile = await OrganizationProfile.findByIdAndDelete(req.params.id);
        if (!profile) return res.status(404).json({ success: false, message: 'Organization profile not found' });
        res.status(200).json({ success: true, message: 'Organization profile deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete organization profile' });
    }
};

// Upsert (singleton) organization profile without specifying ID
export const upsertOrganizationProfile = async (req, res) => {
    try {
        const data = (req.body && typeof req.body === 'object' && !('data' in req.body))
          ? req.body
          : JSON.parse(req.body.data || '{}');

        const payload = buildOrgProfileFromAdmin(data);
        if (!payload.profile || !payload.profile.en || payload.profile.en.trim().length === 0) {
            payload.profile = { en: 'Organization profile', per: payload.profile?.per || '', ps: payload.profile?.ps || '' };
        }

        // Find latest existing profile
        const existing = await OrganizationProfile.findOne().sort({ _id: -1 });
        if (existing) {
            const updated = await OrganizationProfile.findByIdAndUpdate(existing._id, payload, { new: true });
            return res.status(200).json({ success: true, data: updated });
        } else {
            const created = new OrganizationProfile(payload);
            await created.save();
            return res.status(201).json({ success: true, data: created });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to upsert organization profile', error: error.message });
    }
};
// Sliced getters for Option B
export const getMissionVisionSummary = async (req, res) => {
  try {
    const profile = await OrganizationProfile
      .findOne({ singleton: true }, { mission: 1, vision: 1, summary: 1, updatedAt: 1 })
      .sort({ updatedAt: -1, _id: -1 })
      .lean();

    if (!profile) {
      console.warn('[OrgProfile] GET /mission-vision: no profile found');
      return res.status(200).json({ success: true, data: { mission: null, vision: null, summary: null } });
    }

    const { mission = null, vision = null, summary = null } = profile || {};
    return res.status(200).json({ success: true, data: { mission, vision, summary } });
  } catch (e) {
    console.error('[OrgProfile] GET /mission-vision error', { message: e.message, stack: e.stack });
    return res.status(500).json({ success: false, message: 'Failed to fetch mission & vision', error: e.message });
  }
};

export const getStrategicUnits = async (req, res) => {
 try {
   const profile = await OrganizationProfile.findOne().sort({ _id: -1 }).lean();
   if (!profile) return res.status(200).json({ success: true, data: { strategicUnits: [] } });
   const { strategicUnits = [] } = profile;
   return res.status(200).json({ success: true, data: { strategicUnits } });
 } catch (e) {
   return res.status(500).json({ success: false, message: 'Failed to fetch strategic units', error: e.message });
 }
};

export const getStructure = async (req, res) => {
 try {
   const profile = await OrganizationProfile.findOne().sort({ _id: -1 }).lean();
   if (!profile) return res.status(200).json({ success: true, data: { structure: null } });
   const { structure = null } = profile;
   return res.status(200).json({ success: true, data: { structure } });
 } catch (e) {
   return res.status(500).json({ success: false, message: 'Failed to fetch organizational structure', error: e.message });
 }
};

// Admin-friendly PATCH endpoints for Option C
export const patchMissionVisionSummary = async (req, res) => {
  const startedAt = Date.now();
  console.log('[OrgProfile] PATCH /mission-vision invoked', { path: req.originalUrl, method: req.method });
  try {
    const body = (req.body && typeof req.body === 'object' && !('data' in req.body)) ? req.body : JSON.parse(req.body.data || '{}');
    const payload = buildOrgProfileFromAdmin({
      mission: body.mission,
      vision: body.vision,
      summary: body.summary,
    });

    // Singleton upsert so reads always match writes
    const updated = await OrganizationProfile.findOneAndUpdate(
      { singleton: true },
      {
        $set: {
          ...(payload.mission ? { mission: payload.mission } : {}),
          ...(payload.vision ? { vision: payload.vision } : {}),
          ...(payload.summary ? { summary: payload.summary } : {}),
        },
        $setOnInsert: {
          singleton: true,
          profile: { en: 'Organization profile', per: '', ps: '' },
        },
      },
      { new: true, upsert: true }
    ).lean();

    console.log('[OrgProfile] PATCH /mission-vision upserted', { id: updated?._id?.toString(), durationMs: Date.now() - startedAt });
    return res.status(200).json({ success: true, data: updated });
  } catch (e) {
    console.error('[OrgProfile] PATCH /mission-vision error', { message: e.message, stack: e.stack });
    return res.status(500).json({ success: false, message: 'Failed to update mission & vision', error: e.message });
  }
};

export const patchStrategicUnits = async (req, res) => {
 try {
   const body = (req.body && typeof req.body === 'object' && !('data' in req.body)) ? req.body : JSON.parse(req.body.data || '{}');
   const units = Array.isArray(body.strategicUnits) ? body.strategicUnits : [];
   const mapped = {
     strategicUnits: units.map(u => ({
       name: mapLangFromAdmin(u?.name || {}),
       description: mapLangFromAdmin(u?.description || {}),
     }))
   };
   const existing = await OrganizationProfile.findOne().sort({ _id: -1 });
   if (existing) {
     const updated = await OrganizationProfile.findByIdAndUpdate(existing._id, { $set: mapped }, { new: true });
     return res.status(200).json({ success: true, data: updated });
   } else {
     const created = new OrganizationProfile({ profile: { en: 'Organization profile', per: '', ps: '' }, ...mapped });
     await created.save();
     return res.status(201).json({ success: true, data: created });
   }
 } catch (e) {
   return res.status(500).json({ success: false, message: 'Failed to update strategic units', error: e.message });
 }
};

export const patchStructure = async (req, res) => {
 try {
   const body = (req.body && typeof req.body === 'object' && !('data' in req.body)) ? req.body : JSON.parse(req.body.data || '{}');
   const mapped = { structure: mapLangFromAdmin(body.structure || {}) };
   const existing = await OrganizationProfile.findOne().sort({ _id: -1 });
   if (existing) {
     const updated = await OrganizationProfile.findByIdAndUpdate(existing._id, { $set: mapped }, { new: true });
     return res.status(200).json({ success: true, data: updated });
   } else {
     const created = new OrganizationProfile({ profile: { en: 'Organization profile', per: '', ps: '' }, ...mapped });
     await created.save();
     return res.status(201).json({ success: true, data: created });
   }
 } catch (e) {
   return res.status(500).json({ success: false, message: 'Failed to update organizational structure', error: e.message });
 }
};

// Public endpoints for board and executive team
export const getBoardMembers = async (req, res) => {
  try {
    const members = await TeamMember.find({
      role: 'Board',
      active: true,
      status: 'Published'
    })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data: members || [] });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to fetch board members', error: e.message });
  }
};

export const getExecutiveTeam = async (req, res) => {
  try {
    const members = await TeamMember.find({
      role: 'Executive',
      active: true,
      status: 'Published'
    })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data: members || [] });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to fetch executive team', error: e.message });
  }
};
