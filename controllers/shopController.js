import mongoose from 'mongoose';

// Mock Product model for now - replace with actual model later
const ProductSchema = new mongoose.Schema({
    title: {
        en: { type: String, default: '' },
        dr: { type: String, default: '' },
        ps: { type: String, default: '' }
    },
    description: {
        en: { type: String, default: '' },
        dr: { type: String, default: '' },
        ps: { type: String, default: '' }
    },
    price: { type: Number, required: true },
    category: String,
    images: [{
        url: String,
        filename: String,
        originalName: String,
        size: Number,
        mimetype: String
    }],
    inventory: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Mock Cart model
const CartSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    items: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        quantity: { type: Number, default: 1 },
        price: Number
    }],
    total: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'completed', 'abandoned'], default: 'active' },
    createdAt: { type: Date, default: Date.now }
});

const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
const Cart = mongoose.models.Cart || mongoose.model('Cart', CartSchema);

// Product endpoints
export const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find({ status: 'active' }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: products });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch products' });
    }
};

export const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.status(200).json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch product' });
    }
};

export const createProduct = async (req, res) => {
    try {
        const productData = JSON.parse(req.body.data || '{}');
        const product = new Product(productData);
        await product.save();
        res.status(201).json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create product' });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const productData = JSON.parse(req.body.data || '{}');
        const product = await Product.findByIdAndUpdate(req.params.id, productData, { new: true });
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.status(200).json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update product' });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.status(200).json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete product' });
    }
};

// Cart endpoints
export const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.user?.id, status: 'active' }).populate('items.productId');
        res.status(200).json({ success: true, data: cart });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch cart' });
    }
};

export const addToCart = async (req, res) => {
    try {
        const { productId, quantity } = req.body;
        const cart = await Cart.findOne({ userId: req.user?.id, status: 'active' });
        
        if (!cart) {
            const newCart = new Cart({
                userId: req.user?.id,
                items: [{ productId, quantity }],
                total: 0
            });
            await newCart.save();
        } else {
            const existingItem = cart.items.find(item => item.productId.toString() === productId);
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.items.push({ productId, quantity });
            }
            await cart.save();
        }
        
        res.status(200).json({ success: true, message: 'Item added to cart' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to add to cart' });
    }
};

export const checkout = async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.user?.id, status: 'active' });
        if (!cart) {
            return res.status(404).json({ success: false, message: 'Cart not found' });
        }
        
        cart.status = 'completed';
        await cart.save();
        
        res.status(200).json({ success: true, message: 'Checkout completed successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to checkout' });
    }
};
