import eventModel from '../models/eventModel.js';
import articlesModel from '../models/articlesModel.js';
import newsModel from '../models/newsModel.js';
import Program from '../models/programModel.js';
import FocusArea from '../models/focusAreaModel.js';
import Province from '../models/provinceModel.js';
import SuccessStory from '../models/successStoryModel.js';
import CaseStudy from '../models/caseStudyModel.js';
import Volunteer from '../models/volunteerModel.js';
import OpportunityApplication from '../models/opportunityApplication.js';

/**
 * Public statistics endpoint for frontend counter component
 * Returns key statistics that can be displayed on the homepage
 */
export const getPublicStatistics = async (req, res) => {
    try {
        // Get counts for main entities
        const [
            totalPrograms,
            totalFocusAreas,
            totalProvinces,
            totalEvents,
            totalArticles,
            totalNews,
            totalSuccessStories,
            totalCaseStudies,
            totalVolunteers,
            totalApplications
        ] = await Promise.all([
            Program.countDocuments({ status: 'active' }).catch(() => Program.countDocuments()),
            FocusArea.countDocuments({ status: 'active' }).catch(() => FocusArea.countDocuments()),
            Province.countDocuments(),
            eventModel.countDocuments({ status: { $in: ['Published', 'published', 'upcoming'] } }).catch(() => eventModel.countDocuments()),
            articlesModel.countDocuments({ status: { $in: ['Published', 'published'] } }).catch(() => articlesModel.countDocuments()),
            newsModel.countDocuments({ status: 'Published' }).catch(() => newsModel.countDocuments()),
            SuccessStory.countDocuments({ status: 'Published' }).catch(() => SuccessStory.countDocuments()),
            CaseStudy.countDocuments({ status: 'Published' }).catch(() => CaseStudy.countDocuments()),
            Volunteer.countDocuments({ status: { $in: ['active', 'pending'] } }).catch(() => Volunteer.countDocuments()),
            OpportunityApplication.countDocuments({ status: { $in: ['pending', 'reviewed', 'shortlisted', 'accepted'] } }).catch(() => OpportunityApplication.countDocuments())
        ]);

        // Calculate total beneficiaries (this would need to come from program data or a separate field)
        // For now, using a placeholder calculation
        const totalBeneficiaries = 224780; // This should be calculated from actual program data

        // Return statistics in a format suitable for counter component
        const statistics = {
            totalPrograms,
            totalFocusAreas,
            totalProvinces,
            totalEvents,
            totalArticles,
            totalNews,
            totalSuccessStories,
            totalCaseStudies,
            totalVolunteers,
            totalApplications,
            totalBeneficiaries,
            // Additional computed stats
            totalProjects: totalPrograms + totalFocusAreas,
            totalResources: totalArticles + totalNews + totalSuccessStories + totalCaseStudies
        };

        res.status(200).json({
            success: true,
            data: statistics,
            message: 'Statistics fetched successfully'
        });
    } catch (error) {
        console.error('Error fetching public statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch statistics',
            error: error.message
        });
    }
};


