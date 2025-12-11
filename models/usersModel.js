import mongoose from "mongoose";

const Schema = mongoose.Schema;

const usersSchema = new Schema(
    {
        firstName:
        {
            en: {
                type: String,
                required: [true, 'First name is required'],
                trim: true
            },
            per: {
                type: String,
                trim: true
            },
            ps: {
                type: String,
                trim: true
            }
        },
        lastName:
        {
            en: {
                type: String,
                required: [true, 'Last name is required'],
                trim: true
            },
            per: {
                type: String,
                trim: true
            },
            ps: {
                type: String,
                trim: true
            }
        },
        gender:
        {
            type: String,
            enum: {
                values: ['Male', 'Female'],
                message: 'Gender must be either Male or Female'
            }
        },
        email: 
        {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email']
        },
        username:
        {
            type: String,
            unique: true,
            sparse: true,
            trim: true
        },
        role:
        {
            type: String,
            required: [true, 'Role is required'],
            trim: true
        },
        password:
        {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters long']
        },
        userImage:
        {
            type: String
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
            }
        }]
    },
    {
        timestamps: true
    });

    export default mongoose.model('users', usersSchema);
