import mongoose from "mongoose";
const Schema = mongoose.Schema;

const AboutSchema = new Schema({
    mission: {
        en: {
            type: String,
            minLength: 3,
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
    vision: {
        en: {
            type: String,
            minLength: 3,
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
    story: {
        en: {
            type: String,
            minLength: 3,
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
    values: {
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
    history: {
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
    yearOfEstablish: {
        type: String
    },
    location: {
        en: {
            type: String,
            minLength: 2,
            maxLength: 200
        },
        per: {
            type: String,
            minLength: 2,
            maxLength: 200
        },
        ps: {
            type: String,
            minLength: 2,
            maxLength: 200
        }
    },
    country: {
        en: {
            type: String,
            minLength: 2,
            maxLength: 100
        },
        per: {
            type: String,
            minLength: 2,
            maxLength: 100
        },
        ps: {
            type: String,
            minLength: 2,
            maxLength: 100
        }
    },
    email: {
        type: String,
        minLength: 3,
        maxLength: 200
    },
    mobile: {
        type: String,
        minLength: 5,
        maxLength: 15
    },
    maleEmp: {
        type: Number
    },
    femaleEmp: {
        type: Number
    },
    totalEmp: {
        type: Number
    },
    status: {
        type: String,
        required: false,
        default: 'active'
    },
    logo: {
        type: String,
        required: false,
        maxLength: 200
    },
    imageUrl: {
        type: String,
        required: false,
        maxLength: 200
    },
    heroImage: {
        type: String,
        required: false
    },
    image: {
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
        }
    },
    description: {
        en: {
            type: String,
            minLength: 3,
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

},
{
timestamps: true
});

export default mongoose.model('ngo_about', AboutSchema);
