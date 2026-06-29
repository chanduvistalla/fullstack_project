const Order = require('../models/Order');

// @desc    Create a new order
// @route   POST /api/orders
// @access  Public
const createOrder = async (req, res, next) => {
  try {
    const { userId, products, totalAmount, status } = req.body;

    if (!userId || !products || products.length === 0 || totalAmount === undefined) {
      res.status(400);
      throw new Error('Please provide userId, products, and totalAmount');
    }

    const order = new Order({
      userId,
      products,
      totalAmount,
      status: status || 'pending',
    });

    const createdOrder = await order.save();

    // Populate user and product info for response
    await createdOrder.populate('userId', 'name');
    await createdOrder.populate('products.productId', 'name');

    res.status(201).json(createdOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Public
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate('userId', 'name')
      .populate('products.productId', 'name');
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Public
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name')
      .populate('products.productId', 'name');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order
// @route   PUT /api/orders/:id
// @access  Public
const updateOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    order.status = req.body.status !== undefined ? req.body.status : order.status;
    order.totalAmount = req.body.totalAmount !== undefined ? req.body.totalAmount : order.totalAmount;
    order.products = req.body.products !== undefined ? req.body.products : order.products;

    const updatedOrder = await order.save();
    
    // Return status/fields matching spec
    res.json({
      _id: updatedOrder._id,
      status: updatedOrder.status,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Public
const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
};
