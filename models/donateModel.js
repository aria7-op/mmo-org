import mongoose from "mongoose";
const Schema = mongoose.Schema;

const donateSchema = new Schema({
    type: {
        type: String,
        enum: ['donation', 'config', 'amount', 'paymentMethod'],
        default: 'donation'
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

    donorName: {
    type: String,
    
},
  donorEmail: {
    type: String,
    lowercase: true
  },
  mobile: {
    type: String
  },
  country:{
    type: String
  },
  city: {
    type: String,
    trim: true
  },
  zipCode: {
    type: String,
    trim: true
  },
  period: {
    type: String,
    enum: ['one_time', 'two_time', 'three_time'],
    default: 'one_time'
  },
  amount: {
    type: Number,
  },
  currency: {
    type: String
  },
  donationDate: {
    type: Date,
    default: Date.now
  },
  paymentMethod: {
    type: String,
    enum: ['credit-card', 'paypal', 'bank-transfer', 'stripe', 'Credit Card', 'PayPal', 'Bank Transfer', 'Stripe', 'dbt', 'cp', 'pp'],
    default: 'credit-card'
  },
    paymentStatus: {
        type: String,
        required: false,
        enum: ['pending', 'completed', 'failed', 'refunded', 'Pending', 'Completed', 'Failed', 'Refunded'],
        default: 'pending'
    },
    heroImage: {
        type: String,
        required: false
    },
    stripePaymentIntentId: {
        type: String,
        required: false
    },
    stripeCustomerId: {
        type: String,
        required: false
    }
},
{
    timestamps: true
});

export default mongoose.model("Donate", donateSchema);