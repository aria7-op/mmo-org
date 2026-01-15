import mongoose from "mongoose";
const Schema = mongoose.Schema;

const DepartmentsSchema = new Schema({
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
    departments: [{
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
        responsibilities: [{
            en: {
                type: String,
                required: true,
                minLength: 5,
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
        headOfDepartment: {
            name: {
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
            title: {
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
            email: {
                type: String,
                minLength: 0,
                maxLength: 100
            },
            phone: {
                type: String,
                minLength: 0,
                maxLength: 20
            }
        },
        teamSize: {
            type: Number,
            min: 0,
            default: 0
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
    organizationalStructure: {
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

export default mongoose.model('ngo_departments', DepartmentsSchema);
