import mongoose from 'mongoose';

const LangSchema = new mongoose.Schema({
  en: { type: String, required: true, trim: true },
  per: { type: String, trim: true },
  ps: { type: String, trim: true },
}, { _id: false });

const menuSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, trim: true },
  title: { type: LangSchema, required: true },
  path: { type: String, required: true, trim: true },
  location: { type: String, default: 'main', index: true },
  parentKey: { type: String, default: null, index: true },
  order: { type: Number, default: 1, index: true },
  active: { type: Boolean, default: true, index: true },
  status: { type: String, enum: ['Draft','Published','Archived'], default: 'Published', index: true },
  meta: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

menuSchema.index({ location: 1, parentKey: 1, order: 1 });

const Menu = mongoose.model('menus', menuSchema);
export default Menu;
