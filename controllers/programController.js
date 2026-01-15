import { createRequire } from 'module';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Program from '../models/Program.js';

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = path.join(__dirname, '../uploads/programs');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: function (req, file, cb) {
        // Allow images only
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'), false);
        }
    }
});

// Get all programs
export const getAllPrograms = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', lang = 'en' } = req.query;
        
        // Build search query
        const searchQuery = search ? {
            $or: [
                { [`title.${lang}`]: { $regex: search, $options: 'i' } },
                { [`description.${lang}`]: { $regex: search, $options: 'i' } },
                { [`overview.${lang}`]: { $regex: search, $options: 'i' } }
            ]
        } : {};

        const programs = await Program.find({
            ...searchQuery,
            isActive: true
        })
        .sort({ order: 1, createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .populate('createdBy', 'name email')
        .populate('updatedBy', 'name email');

        const total = await Program.countDocuments({
            ...searchQuery,
            isActive: true
        });

        res.json({
            success: true,
            data: programs,
            pagination: {
                current: parseInt(page),
                pageSize: parseInt(limit),
                total: total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error fetching programs:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching programs',
            error: error.message
        });
    }
};

// Get program by slug
export const getProgramBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const { lang = 'en' } = req.query;

        const program = await Program.findOne({ 
            slug, 
            isActive: true 
        })
        .populate('createdBy', 'name email')
        .populate('updatedBy', 'name email');

        if (!program) {
            return res.status(404).json({
                success: false,
                message: 'Program not found'
            });
        }

        res.json({
            success: true,
            data: program
        });
    } catch (error) {
        console.error('Error fetching program:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching program',
            error: error.message
        });
    }
};

// Create new program
export const createProgram = async (req, res) => {
    try {
        const programData = {
            ...req.body,
            createdBy: req.user.id,
            order: await Program.countDocuments() // Auto-increment order
        };

        // Handle file uploads
        if (req.files) {
            if (req.files.heroImage) {
                programData.heroImage = {
                    url: `/uploads/programs/${req.files.heroImage[0].filename}`,
                    filename: req.files.heroImage[0].filename,
                    mimetype: req.files.heroImage[0].mimetype,
                    size: req.files.heroImage[0].size
                };
            }

            if (req.files.logo) {
                programData.logo = {
                    url: `/uploads/programs/${req.files.logo[0].filename}`,
                    filename: req.files.logo[0].filename,
                    mimetype: req.files.logo[0].mimetype,
                    size: req.files.logo[0].size
                };
            }
        }

        const program = new Program(programData);
        await program.save();

        const populatedProgram = await Program.findById(program._id)
            .populate('createdBy', 'name email');

        res.status(201).json({
            success: true,
            message: 'Program created successfully',
            data: populatedProgram
        });
    } catch (error) {
        console.error('Error creating program:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating program',
            error: error.message
        });
    }
};

// Update program
export const updateProgram = async (req, res) => {
    try {
        const { slug } = req.params;
        const updateData = {
            ...req.body,
            updatedBy: req.user.id,
            updatedAt: new Date()
        };

        // Handle file uploads
        if (req.files) {
            if (req.files.heroImage) {
                updateData.heroImage = {
                    url: `/uploads/programs/${req.files.heroImage[0].filename}`,
                    filename: req.files.heroImage[0].filename,
                    mimetype: req.files.heroImage[0].mimetype,
                    size: req.files.heroImage[0].size
                };
            }

            if (req.files.logo) {
                updateData.logo = {
                    url: `/uploads/programs/${req.files.logo[0].filename}`,
                    filename: req.files.logo[0].filename,
                    mimetype: req.files.logo[0].mimetype,
                    size: req.files.logo[0].size
                };
            }
        }

        const program = await Program.findOneAndUpdate(
            { slug },
            updateData,
            { new: true, runValidators: true }
        )
        .populate('createdBy', 'name email')
        .populate('updatedBy', 'name email');

        if (!program) {
            return res.status(404).json({
                success: false,
                message: 'Program not found'
            });
        }

        res.json({
            success: true,
            message: 'Program updated successfully',
            data: program
        });
    } catch (error) {
        console.error('Error updating program:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating program',
            error: error.message
        });
    }
};

// Delete program
export const deleteProgram = async (req, res) => {
    try {
        const { slug } = req.params;

        const program = await Program.findOneAndDelete({ slug });

        if (!program) {
            return res.status(404).json({
                success: false,
                message: 'Program not found'
            });
        }

        // Delete associated image files
        if (program.heroImage && program.heroImage.filename) {
            const heroImagePath = path.join(__dirname, '../uploads/programs', program.heroImage.filename);
            if (fs.existsSync(heroImagePath)) {
                fs.unlinkSync(heroImagePath);
            }
        }

        if (program.logo && program.logo.filename) {
            const logoImagePath = path.join(__dirname, '../uploads/programs', program.logo.filename);
            if (fs.existsSync(logoImagePath)) {
                fs.unlinkSync(logoImagePath);
            }
        }

        res.json({
            success: true,
            message: 'Program deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting program:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting program',
            error: error.message
        });
    }
};

// Upload middleware for handling multiple files
export const uploadProgramFiles = upload.fields([
    { name: 'heroImage', maxCount: 1 },
    { name: 'logo', maxCount: 1 }
]);

// Reorder programs
export const reorderPrograms = async (req, res) => {
    try {
        const { programs } = req.body; // Array of { id, order }

        const updatePromises = programs.map(({ id, order }) =>
            Program.findByIdAndUpdate(id, { order })
        );

        await Promise.all(updatePromises);

        res.json({
            success: true,
            message: 'Programs reordered successfully'
        });
    } catch (error) {
        console.error('Error reordering programs:', error);
        res.status(500).json({
            success: false,
            message: 'Error reordering programs',
            error: error.message
        });
    }
};