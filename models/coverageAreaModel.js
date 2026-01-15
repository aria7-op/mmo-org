import mongoose from "mongoose";
const Schema = mongoose.Schema;

const CoverageAreaSchema = new Schema({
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
    coverageStatistics: {
        totalProvinces: {
            type: Number,
            min: 0,
            default: 0
        },
        totalDistricts: {
            type: Number,
            min: 0,
            default: 0
        },
        totalVillages: {
            type: Number,
            min: 0,
            default: 0
        },
        totalBeneficiaries: {
            type: Number,
            min: 0,
            default: 0
        },
        totalSchools: {
            type: Number,
            min: 0,
            default: 0
        },
        totalClinics: {
            type: Number,
            min: 0,
            default: 0
        }
    },
    provinces: [{
        name: {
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
        capital: {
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
        population: {
            type: Number,
            min: 0,
            default: 0
        },
        area: {
            type: Number,
            min: 0,
            default: 0
        },
        districts: {
            type: Number,
            min: 0,
            default: 0
        },
        villages: {
            type: Number,
            min: 0,
            default: 0
        },
        beneficiaries: {
            type: Number,
            min: 0,
            default: 0
        },
        programs: [{
            type: String,
            enum: ['education', 'healthcare', 'community-development', 'emergency-relief', 'women-empowerment', 'youth-development']
        }],
        challenges: [{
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
        }],
        achievements: [{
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
        }],
        mapCoordinates: {
            latitude: {
                type: Number,
                min: -90,
                max: 90
            },
            longitude: {
                type: Number,
                min: -180,
                max: 180
            }
        },
        status: {
            type: String,
            enum: ['active', 'expanding', 'planned'],
            default: 'active'
        },
        coveragePercentage: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },
        order: {
            type: Number,
            default: 0
        }
    }],
    programFocus: [{
        name: {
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
        description: {
            en: {
                type: String,
                required: true,
                minLength: 10,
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
    impactStories: [{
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
        story: {
            en: {
                type: String,
                required: true,
                minLength: 20,
                maxLength: 2000
            },
            per: {
                type: String,
                minLength: 0,
                maxLength: 2000
            },
            ps: {
                type: String,
                minLength: 0,
                maxLength: 2000
            }
        },
        location: {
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
        category: {
            type: String,
            enum: ['education', 'healthcare', 'community', 'emergency', 'success'],
            default: 'success'
        },
        date: {
            type: Date,
            default: Date.now
        },
        featured: {
            type: Boolean,
            default: false
        },
        order: {
            type: Number,
            default: 0
        }
    }],
    futureExpansion: {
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
    heroImage: {
        type: String,
        maxLength: 200
    },
    mapImage: {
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

export default mongoose.model('ngo_coverage_area', CoverageAreaSchema);
