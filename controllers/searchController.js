import mongoose from 'mongoose';

// Import all models for comprehensive search
import News from '../models/newsModel.js';
import Event from '../models/eventModel.js';
import Article from '../models/articlesModel.js';
import Program from '../models/Program.js';
import Project from '../models/projectModel.js';
import FocusArea from '../models/focusAreaModel.js';
import SuccessStory from '../models/successStoryModel.js';
import CaseStudy from '../models/caseStudyModel.js';
import Gallery from '../models/galleryModel.js';
import Opportunity from '../models/opportunities.js';

export const globalSearch = async (req, res) => {
    try {
        const { q, type, limit = 20, page = 1 } = req.query;
        
        if (!q || q.trim() === '') {
            return res.status(400).json({ 
                success: false, 
                message: 'Search query is required' 
            });
        }

        const searchRegex = new RegExp(q.trim(), 'i');
        const skip = (page - 1) * limit;

        let results = [];
        let totalResults = 0;

        // Define search configurations for each content type
        const searchConfigs = [
            {
                model: News,
                name: 'news',
                fields: ['title.en', 'title.dr', 'title.ps', 'content.en', 'content.dr', 'content.ps'],
                additionalFilters: { status: 'active' }
            },
            {
                model: Event,
                name: 'events',
                fields: ['title.en', 'title.dr', 'title.ps', 'description.en', 'description.dr', 'description.ps'],
                additionalFilters: { status: 'active' }
            },
            {
                model: Article,
                name: 'articles',
                fields: ['title.en', 'title.dr', 'title.ps', 'content.en', 'content.dr', 'content.ps'],
                additionalFilters: { status: 'active' }
            },
            {
                model: Program,
                name: 'programs',
                fields: ['name.en', 'name.dr', 'name.ps', 'description.en', 'description.dr', 'description.ps'],
                additionalFilters: { status: 'active' }
            },
            {
                model: Project,
                name: 'projects',
                fields: ['title.en', 'title.dr', 'title.ps', 'description.en', 'description.dr', 'description.ps'],
                additionalFilters: { status: 'active' }
            },
            {
                model: FocusArea,
                name: 'focusAreas',
                fields: ['name.en', 'name.dr', 'name.ps', 'description.en', 'description.dr', 'description.ps'],
                additionalFilters: { status: 'active' }
            },
            {
                model: SuccessStory,
                name: 'successStories',
                fields: ['title.en', 'title.dr', 'title.ps', 'content.en', 'content.dr', 'content.ps'],
                additionalFilters: { status: 'active' }
            },
            {
                model: CaseStudy,
                name: 'caseStudies',
                fields: ['title.en', 'title.dr', 'title.ps', 'content.en', 'content.dr', 'content.ps'],
                additionalFilters: { status: 'active' }
            },
            {
                model: Gallery,
                name: 'gallery',
                fields: ['title.en', 'title.dr', 'title.ps', 'description.en', 'description.dr', 'description.ps'],
                additionalFilters: { status: 'active' }
            },
            {
                model: Opportunity,
                name: 'opportunities',
                fields: ['title.en', 'title.dr', 'title.ps', 'description.en', 'description.dr', 'description.ps'],
                additionalFilters: { status: 'active' }
            }
        ];

        // Filter by type if specified
        const filteredConfigs = type ? 
            searchConfigs.filter(config => config.name === type) : 
            searchConfigs;

        // Perform search across all specified models
        for (const config of filteredConfigs) {
            const searchQuery = {
                $and: [
                    config.additionalFilters,
                    {
                        $or: config.fields.map(field => ({ [field]: searchRegex }))
                    }
                ]
            };

            try {
                const items = await config.model
                    .find(searchQuery)
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(parseInt(limit));

                const count = await config.model.countDocuments(searchQuery);

                results.push({
                    type: config.name,
                    items: items,
                    count: count
                });

                totalResults += count;
            } catch (error) {
                console.error(`Error searching ${config.name}:`, error);
            }
        }

        const totalPages = Math.ceil(totalResults / limit);

        res.status(200).json({
            success: true,
            data: {
                query: q,
                results: results,
                totalResults,
                currentPage: parseInt(page),
                totalPages,
                limit: parseInt(limit)
            },
            message: `Found ${totalResults} results for "${q}"`
        });

    } catch (error) {
        console.error('Global search error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Search failed. Please try again.' 
        });
    }
};

export const searchSuggestions = async (req, res) => {
    try {
        const { q, limit = 5 } = req.query;
        
        if (!q || q.trim() === '') {
            return res.status(200).json({ success: true, data: [] });
        }

        const searchRegex = new RegExp(q.trim(), 'i');
        const suggestions = [];

        // Get recent news titles for suggestions
        const newsSuggestions = await News
            .find({ 
                status: 'active',
                $or: [
                    { 'title.en': searchRegex },
                    { 'title.dr': searchRegex },
                    { 'title.ps': searchRegex }
                ]
            })
            .select('title')
            .limit(limit);

        suggestions.push(...newsSuggestions.map(item => ({
            text: item.title.en || item.title.dr || item.title.ps,
            type: 'news',
            url: `/news/${item._id}`
        })));

        res.status(200).json({ 
            success: true, 
            data: suggestions.slice(0, limit) 
        });

    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to get suggestions' 
        });
    }
};
