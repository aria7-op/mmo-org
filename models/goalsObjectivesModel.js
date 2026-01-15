import mongoose from "mongoose";
const Schema = mongoose.Schema;

const GoalsObjectivesSchema = new Schema({
    title: {
        en: {
            type: String,
            required: true,
            minLength: 3,
            maxLength: 200
        },
        per: {
            type: String,
            minLength: 0,
            maxLength: 200
        },
        ps: {
            type: String,
            minLength: 0,
            maxLength: 200
        }
    },
    subtitle: {
        en: {
            type: String,
            minLength: 0,
            maxLength: 500
        },
        per: {
            type: String,
            minLength: 0,
            maxLength: 500
        },
        ps: {
            type: String,
            minLength: 0,
            maxLength: 500
        }
    },
    introduction: {
        en: {
            type: String,
            required: true,
            minLength: 10,
            maxLength: 1000000
        },
        per: {
            type: String,
            minLength: 0,
            maxLength: 1000000
        },
        ps: {
            type: String,
            minLength: 0,
            maxLength: 1000000
        }
    },
    strategicGoals: [{
        title: {
            en: {
                type: String,
                required: true,
                minLength: 3,
                maxLength: 200
            },
            per: {
                type: String,
                minLength: 0,
                maxLength: 200
            },
            ps: {
                type: String,
                minLength: 0,
                maxLength: 200
            }
        },
        description: {
            en: {
                type: String,
                required: true,
                minLength: 10,
                maxLength: 1000
            },
            per: {
                type: String,
                minLength: 0,
                maxLength: 1000
            },
            ps: {
                type: String,
                minLength: 0,
                maxLength: 1000
            }
        },
        icon: {
            type: String,
            minLength: 0,
            maxLength: 100
        },
        color: {
            type: String,
            minLength: 0,
            maxLength: 20
        },
        order: {
            type: Number,
            default: 0
        }
    }],
    objectives: [{
        title: {
            en: {
                type: String,
                required: true,
                minLength: 3,
                maxLength: 200
            },
            per: {
                type: String,
                minLength: 0,
                maxLength: 200
            },
            ps: {
                type: String,
                minLength: 0,
                maxLength: 200
            }
        },
        description: {
            en: {
                type: String,
                required: true,
                minLength: 10,
                maxLength: 1000
            },
            per: {
                type: String,
                minLength: 0,
                maxLength: 1000
            },
            ps: {
                type: String,
                minLength: 0,
                maxLength: 1000
            }
        },
        category: {
            type: String,
            enum: ['short_term', 'medium_term', 'long_term'],
            default: 'short_term'
        },
        timeline: {
            type: String,
            minLength: 0,
            maxLength: 100
        },
        order: {
            type: Number,
            default: 0
        }
    }],
    impactMetrics: [{
        metric: {
            en: {
                type: String,
                required: true,
                minLength: 3,
                maxLength: 100
            },
            per: {
                type: String,
                minLength: 0,
                maxLength: 100
            },
            ps: {
                type: String,
                minLength: 0,
                maxLength: 100
            }
        },
        value: {
            type: String,
            required: true,
            minLength: 1,
            maxLength: 50
        },
        unit: {
            en: {
                type: String,
                minLength: 0,
                maxLength: 50
            },
            per: {
                type: String,
                minLength: 0,
                maxLength: 50
            },
            ps: {
                type: String,
                minLength: 0,
                maxLength: 50
            }
        },
        color: {
            type: String,
            minLength: 0,
            maxLength: 20
        },
        order: {
            type: Number,
            default: 0
        }
    }],
    heroImage: {
        type: String,
        maxLength: 200
    },
    images: [{
        url: {
            type: String,
            required: false
        },
        filename: {
            type: String,
            required: false
        },
        originalName: {
            type: String,
            required: false
        },
        size: {
            type: Number,
            required: false
        },
        mimetype: {
            type: String,
            required: false
        },
        alt: {
            en: {
                type: String,
                minLength: 0,
                maxLength: 200
            },
            per: {
                type: String,
                minLength: 0,
                maxLength: 200
            },
            ps: {
                type: String,
                minLength: 0,
                maxLength: 200
            }
        }
    }],
    status: {
        type: String,
        required: false,
        default: 'active',
        enum: ['active', 'inactive', 'draft']
    },
    metadata: {
        metaTitle: {
            en: {
                type: String,
                minLength: 0,
                maxLength: 60
            },
            per: {
                type: String,
                minLength: 0,
                maxLength: 60
            },
            ps: {
                type: String,
                minLength: 0,
                maxLength: 60
            }
        },
        metaDescription: {
            en: {
                type: String,
                minLength: 0,
                maxLength: 160
            },
            per: {
                type: String,
                minLength: 0,
                maxLength: 160
            },
            ps: {
                type: String,
                minLength: 0,
                maxLength: 160
            }
        },
        keywords: [{
            type: String,
            minLength: 0,
            maxLength: 50
        }]
    }
}, {
    timestamps: true
});

export default mongoose.model('ngo_goals_objectives', GoalsObjectivesSchema);
