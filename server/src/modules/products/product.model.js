
import mongoose from 'mongoose'

// Create a schema named productSchema
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength:1
    },
    price: {
        type: Number,
        required: true,
        min:1
    },
    category: {
        type: String,
        required: true,
        trim:true
    },
    description: {
        type: String,
        trim:true
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
        default:0
    }
},{timestamps:true});

// Create a model named Product.
const Product = mongoose.model('Product', productSchema);

export default Product;