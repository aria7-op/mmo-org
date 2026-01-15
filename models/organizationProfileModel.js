import mongoose from "mongoose";

const Schema = mongoose.Schema;

const organizationProfileSchema = new Schema({
    // Marker for singleton document
    singleton: { type: Boolean, default: true, index: true },
    organizationName: {
        en: {
            type: String,
            default: 'Mission Mind Organization (MMO)'
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    },
    registrationNumber: {
        type: String,
        default: '5249'
    },
    registrationDate: {
        type: Date,
        default: new Date('2021-07-13')
    },
    registeredWith: {
        en: {
            type: String,
            default: 'Ministry of Commerce & Industries, Afghanistan'
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    },
    address: {
        en: {
            type: String,
            default: '15th House, 4th St, Qalai Fatullah, Kabul, Afghanistan'
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    },
    approach: {
        en: {
            type: String
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    },
    profile: {
        en: {
            type: String,
            required: true
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    },
    strategicUnits: [{
        name: {
            en: {
                type: String
            },
            per: {
                type: String
            },
            ps: {
                type: String
            }
        },
        description: {
            en: {
                type: String
            },
            per: {
                type: String
            },
            ps: {
                type: String
            }
        }
    }],
    structure: {
        en: {
            type: String
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    },
    history: {
        en: {
            type: String
        },
        per: {
            type: String
        },
        ps: {
            type: String
        }
    },
    // Fields used by Mission & Vision admin page
    mission: {
        en: { type: String },
        per: { type: String },
        ps: { type: String }
    },
    vision: {
        en: { type: String },
        per: { type: String },
        ps: { type: String }
    },
    summary: {
        en: { type: String },
        per: { type: String },
        ps: { type: String }
    }
}, {
    timestamps: true
});

export default mongoose.model('OrganizationProfile', organizationProfileSchema);


