const express = require('express');

const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.get(
  '/',
  verifyToken,
  authorizeRoles(['customer', 'shopkeeper']),
  async (req, res) => {
    const searchQuery = req.query.query?.toLowerCase();
    const { role: userRole, area: userArea } = req.user;
    const frontendOrigin = (process.env.FRONTEND_URL || req.headers.origin || '').replace(/\/+$/, '');

    try {
      let shopQuery = { role: 'shopkeeper' };

      if (userRole === 'customer' && (!searchQuery || searchQuery.trim() === '')) {
        shopQuery.shopaddress = userArea;
      }

      const shopkeepers = await User.find(shopQuery).lean();

      const result = await Promise.all(
        shopkeepers.map(async (shop) => {
          let products = await Product.find({ shopkeeperId: shop._id }).lean();

          if (searchQuery) {
            products = products.filter((product) =>
              product.productname.toLowerCase().includes(searchQuery)
            );
          }

          if (searchQuery && products.length === 0) {
            return null;
          }

          return {
            shopkeeperId: shop._id,
            name: shop.fullName,
            shopName: shop.shopName || 'Unnamed Shop',
            shopaddress: shop.shopaddress,
            shopLink: frontendOrigin
              ? `${frontendOrigin}/shop/${encodeURIComponent(shop.shopName)}`
              : `/shop/${encodeURIComponent(shop.shopName)}`,
            products: products.map((product) => ({
              name: product.productname,
              price: product.price,
              description: product.description,
              status: product.status,
              image: product.image || '',
            })),
          };
        })
      );

      res.status(200).json(result.filter(Boolean));
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Internal Server Error', error: err.message });
    }
  }
);

router.get('/:shopName', verifyToken, authorizeRoles(['customer']), async (req, res) => {
  const { shopName } = req.params;

  try {
    const shopkeeper = await User.findOne({ shopName });

    if (!shopkeeper) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    const products = await Product.find({ shopkeeperId: shopkeeper._id });

    res.json({
      shopkeeperId: shopkeeper._id,
      name: shopkeeper.shopName,
      image: 'https://via.placeholder.com/150',
      products: products.map((product) => ({
        name: product.productname,
        price: product.price,
        category: product.category,
        description: product.description,
        image: product.image || '',
        stockStatus: product.status,
        stockColor:
          product.status === 'In Stock'
            ? 'green'
            : product.status === 'Low Stock'
              ? 'orange'
              : 'red',
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
