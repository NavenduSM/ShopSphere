const express = require('express');
const router = express.Router();
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config.js/cloudinary.js'); // Cloudinary config file
const Product = require('../models/Product');
const { verifyToken } = require('../middleware/authMiddleware');

// Configure Cloudinary storage for Multer
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'products', // Cloudinary folder
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'limit' }]
  }
});

const upload = multer({ storage });

//  Add new product
router.post('/', verifyToken, upload.single('image'), async (req, res) => {
  try {
    const shopkeeperId = req.user._id;
    const { productname, price, stockQuantity, category, status, description } = req.body;

    const imageUrl = req.file?.path || null; // Cloudinary URL

    const newProduct = new Product({
      productname,
      price: parseFloat(price),
      stockQuantity: parseInt(stockQuantity),
      category,
      status,
      description,
      image: imageUrl, // Store Cloudinary URL
      shopkeeperId
    });

    const response = await newProduct.save();
    res.status(200).json(response);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

//  Get all products for logged-in shopkeeper
router.get('/', verifyToken, async (req, res) => {
  try {
    const shopkeeperId = req.user._id;
    const products = await Product.find({ shopkeeperId });
    res.status(200).json(products);
  } catch (err) {
    console.log(err);
    res.status(500).json('Internal server error');
  }
});

// Get products by shop ID (public)
router.get('/shop/:id', async (req, res) => {
  try {
    const shopkeeperId = req.params.id;
    const products = await Product.find({ shopkeeperId });
    res.status(200).json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json('Internal server error');
  }
});

//  Update product
router.put('/:id', verifyToken, upload.single('image'), async (req, res) => {
  try {
    const productId = req.params.id;
    const updateData = { ...req.body };

    if (req.file) {
      updateData.image = req.file.path; // Cloudinary URL
    }

    const updatedProduct = await Product.findByIdAndUpdate(productId, updateData, { new: true });

    if (!updatedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json(updatedProduct);
  } catch (err) {
    console.error("❌ Error updating product:", err);
    res.status(500).json({ message: "Internal server error", error: err.message });
  }
});

// Delete product
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const productId = req.params.id;
    const deletedProduct = await Product.findByIdAndDelete(productId);

    if (!deletedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.log(err);
    res.status(500).json('Internal server error');
  }
});

module.exports = router;
