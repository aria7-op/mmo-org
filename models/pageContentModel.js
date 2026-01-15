import mongoose from "mongoose";
const Schema = mongoose.Schema;

const PageContentSchema = new Schema({
    pageType: {
        type: String,
        required: true,
        enum: ['about', 'what-we-do', 'programs', 'services', 'departments', 'partnerships', 'coverage', 'story', 'goals', 'monitoring']
    },
    slug: {
        type: String,
        required: true,
        unique: true
    },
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
    content: {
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
    sections: [{
        title: {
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
        },
        content: {
            en: {
                type: String,
                minLength: 0,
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
        type: {
            type: String,
            enum: ['text', 'stats', 'card', 'grid', 'timeline', 'feature'],
            default: 'text'
        },
        order: {
            type: Number,
            default: 0
        },
        stats: [{
            label: {
                en: {
                    type: String,
                    minLength: 0,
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
                minLength: 0,
                maxLength: 50
            },
            description: {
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
        cards: [{
            title: {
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
            },
            description: {
                en: {
                    type: String,
                    minLength: 0,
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
        }]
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
    },
    status: {
        type: String,
        required: false,
        default: 'active',
        enum: ['active', 'inactive', 'draft']
    },
    featured: {
        type: Boolean,
        default: false
    },
    order: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Create indexes for better performance
PageContentSchema.index({ pageType: 1, slug: 1 });
PageContentSchema.index({ status: 1 });
PageContentSchema.index({ featured: 1 });
PageContentSchema.index({ order: 1 });

export default mongoose.model('ngo_page_content', PageContentSchema);
