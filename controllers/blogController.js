import mongoose from 'mongoose';

// Mock Blog model for now - replace with actual model later
const BlogSchema = new mongoose.Schema({
    title: {
        en: { type: String, default: '' },
        dr: { type: String, default: '' },
        ps: { type: String, default: '' }
    },
    content: {
        en: { type: String, default: '' },
        dr: { type: String, default: '' },
        ps: { type: String, default: '' }
    },
    excerpt: {
        en: { type: String, default: '' },
        dr: { type: String, default: '' },
        ps: { type: String, default: '' }
    },
    author: String,
    category: String,
    tags: [String],
    image: {
        url: String,
        filename: String,
        originalName: String,
        size: Number,
        mimetype: String
    },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const Blog = mongoose.models.Blog || mongoose.model('Blog', BlogSchema);

export const getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find({ status: 'active' }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: blogs });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch blogs' });
    }
};

export const getBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.status(404).json({ success: false, message: 'Blog not found' });
        }
        res.status(200).json({ success: true, data: blog });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch blog' });
    }
};

export const createBlog = async (req, res) => {
    try {
        const blogData = JSON.parse(req.body.data || '{}');
        const blog = new Blog(blogData);
        await blog.save();
        res.status(201).json({ success: true, data: blog });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create blog' });
    }
};

export const updateBlog = async (req, res) => {
    try {
        const blogData = JSON.parse(req.body.data || '{}');
        const blog = await Blog.findByIdAndUpdate(req.params.id, blogData, { new: true });
        if (!blog) {
            return res.status(404).json({ success: false, message: 'Blog not found' });
        }
        res.status(200).json({ success: true, data: blog });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update blog' });
    }
};

export const deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findByIdAndDelete(req.params.id);
        if (!blog) {
            return res.status(404).json({ success: false, message: 'Blog not found' });
        }
        res.status(200).json({ success: true, message: 'Blog deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete blog' });
    }
};
