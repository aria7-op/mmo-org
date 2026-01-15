import Menu from '../models/menuModel.js';

const mapLang = (src) => {
  const out = { en: '', per: '', ps: '' };
  if (src && typeof src === 'object') {
    out.en = (src.en || '').trim();
    out.per = (src.dr || src.per || '').trim();
    out.ps = (src.ps || '').trim();
  }
  return out;
};

export const getMenus = async (req, res) => {
  try {
    const { location = 'main', parentKey = null, status = 'Published' } = req.query;
    const q = { location, status, active: true };
    if (parentKey !== undefined) q.parentKey = parentKey;
    const items = await Menu.find(q).sort({ order: 1, createdAt: -1 }).lean();
    return res.status(200).json({ success: true, data: items });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to fetch menus', error: e.message });
  }
};

export const getMenuTree = async (req, res) => {
  try {
    const { key, location = 'main', status = 'Published' } = req.query;
    if (!key) return res.status(400).json({ success: false, message: 'key is required' });
    const root = await Menu.findOne({ key, location, status, active: true }).lean();
    if (!root) return res.status(404).json({ success: false, message: 'Menu not found' });
    const children = await Menu.find({ parentKey: key, location, status, active: true }).sort({ order: 1 }).lean();
    return res.status(200).json({ success: true, data: { root, children } });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to fetch menu tree', error: e.message });
  }
};

export const createMenu = async (req, res) => {
  try {
    const body = (req.body && typeof req.body === 'object' && !('data' in req.body)) ? req.body : JSON.parse(req.body.data || '{}');
    const payload = {
      key: body.key,
      title: mapLang(body.title || body.name || {}),
      path: body.path,
      location: body.location || 'main',
      parentKey: body.parentKey ?? null,
      order: Number(body.order) || 1,
      active: body.active !== undefined ? !!body.active : true,
      status: body.status || 'Published',
      meta: body.meta || {},
    };
    const created = new Menu(payload);
    await created.save();
    return res.status(201).json({ success: true, data: created });
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ success: false, message: 'Duplicate key' });
    return res.status(500).json({ success: false, message: 'Failed to create menu', error: e.message });
  }
};

export const updateMenu = async (req, res) => {
  try {
    const body = (req.body && typeof req.body === 'object' && !('data' in req.body)) ? req.body : JSON.parse(req.body.data || '{}');
    const updates = { ...body };
    if (body.title || body.name) updates.title = mapLang(body.title || body.name || {});
    if (body.order !== undefined) updates.order = Number(body.order) || 1;
    if (body.active !== undefined) updates.active = !!body.active;
    const updated = await Menu.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Menu not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to update menu', error: e.message });
  }
};

export const patchMenu = async (req, res) => {
  try {
    const body = (req.body && typeof req.body === 'object' && !('data' in req.body)) ? req.body : JSON.parse(req.body.data || '{}');
    const updates = {};
    if (body.title || body.name) updates.title = mapLang(body.title || body.name || {});
    if (body.path !== undefined) updates.path = body.path;
    if (body.location !== undefined) updates.location = body.location;
    if (body.parentKey !== undefined) updates.parentKey = body.parentKey;
    if (body.order !== undefined) updates.order = Number(body.order) || 1;
    if (body.active !== undefined) updates.active = !!body.active;
    if (body.status !== undefined) updates.status = body.status;
    if (body.meta !== undefined) updates.meta = body.meta;
    const updated = await Menu.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Menu not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to patch menu', error: e.message });
  }
};

export const deleteMenu = async (req, res) => {
  try {
    const deleted = await Menu.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Menu not found' });
    return res.status(200).json({ success: true, message: 'Menu deleted' });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to delete menu', error: e.message });
  }
};
