const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Get cart items by user ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} - Response with cart items
 */
const getCartByUserId = async (req, res) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'User ID is required',
            });
        }

        const cartItems = await prisma.gioHang.findMany({
            where: { userId },
            include: {
                chiTietTruyen: {
                    include: {
                        truyen: true,
                    },
                },
            },
        });

        // Calculate total amount
        const totalAmount = cartItems.reduce((total, item) => {
            return total + (item.chiTietTruyen?.giaBan || 0) * item.soLuong;
        }, 0);

        return res.status(200).json({
            success: true,
            count: cartItems.length,
            totalAmount,
            data: cartItems,
        });
    } catch (error) {
        console.error('Get cart items error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching cart items',
            error: error.message || 'An unexpected error occurred',
        });
    }
};

/**
 * Add item to cart
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} - Response with added cart item
 */
const addToCart = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { maChiTietTruyen, soLuong = 1 } = req.body;

        if (!maChiTietTruyen) {
            return res.status(400).json({
                success: false,
                message: 'Please provide the comic detail ID',
            });
        }

        const chiTietTruyen = await prisma.chiTietTruyen.findUnique({
            where: { id: maChiTietTruyen },
        });

        if (!chiTietTruyen) {
            return res.status(404).json({
                success: false,
                message: 'Comic detail not found',
            });
        }

        if (chiTietTruyen.soLuongTon < soLuong) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock',
                available: chiTietTruyen.soLuongTon,
            });
        }

        const existingCartItem = await prisma.gioHang.findFirst({
            where: {
                userId,
                maChiTietTruyen,
            },
        });

        let cartItem;

        if (existingCartItem) {
            const newQuantity = existingCartItem.soLuong + parseInt(soLuong, 10);

            if (chiTietTruyen.soLuongTon < newQuantity) {
                return res.status(400).json({
                    success: false,
                    message: 'Insufficient stock for new quantity',
                    available: chiTietTruyen.soLuongTon,
                    currentlyInCart: existingCartItem.soLuong,
                });
            }

            cartItem = await prisma.gioHang.update({
                where: { id: existingCartItem.id },
                data: { soLuong: newQuantity },
                include: {
                    chiTietTruyen: {
                        include: {
                            truyen: true,
                        },
                    },
                },
            });
        } else {
            cartItem = await prisma.gioHang.create({
                data: {
                    userId,
                    maChiTietTruyen,
                    soLuong: parseInt(soLuong, 10),
                },
                include: {
                    chiTietTruyen: {
                        include: {
                            truyen: true,
                        },
                    },
                },
            });
        }

        return res.status(201).json({
            success: true,
            message: 'Item added to cart successfully',
            data: cartItem,
        });
    } catch (error) {
        console.error('Add to cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error adding to cart',
            error: error.message,
        });
    }
};

/**
 * Remove item from cart
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} - Response with success message
 */
const removeFromCart = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { id } = req.params;

        const cartItem = await prisma.gioHang.findFirst({
            where: {
                id,
                userId,
            },
        });

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Item not found in cart or you do not have permission to remove it',
            });
        }

        await prisma.gioHang.delete({
            where: { id },
        });

        return res.status(200).json({
            success: true,
            message: 'Item removed from cart successfully',
        });
    } catch (error) {
        console.error('Remove from cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error removing item from cart',
            error: error.message,
        });
    }
};

/**
 * Update cart item quantity
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} - Response with updated cart item
 */
const updateCartItemQuantity = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { id } = req.params;
        const { soLuong } = req.body;

        if (!soLuong || soLuong < 1) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be greater than 0',
            });
        }

        const cartItem = await prisma.gioHang.findFirst({
            where: {
                id,
                userId,
            },
            include: {
                chiTietTruyen: true,
            },
        });

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Item not found in cart or you do not have permission to update it',
            });
        }

        if (cartItem.chiTietTruyen.soLuongTon < soLuong) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock',
                available: cartItem.chiTietTruyen.soLuongTon,
            });
        }

        const updatedCartItem = await prisma.gioHang.update({
            where: { id },
            data: {
                soLuong: parseInt(soLuong, 10),
            },
            include: {
                chiTietTruyen: {
                    include: {
                        truyen: true,
                    },
                },
            },
        });

        return res.status(200).json({
            success: true,
            message: 'Quantity updated successfully',
            data: updatedCartItem,
        });
    } catch (error) {
        console.error('Update cart item quantity error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error updating item quantity',
            error: error.message,
        });
    }
};

/**
 * Clear all items from user's cart
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} - Response with success message
 */
const clearCart = async (req, res) => {
    try {
        const userId = req.user?.id;

        await prisma.gioHang.deleteMany({
            where: {
                userId,
            },
        });

        return res.status(200).json({
            success: true,
            message: 'Cart cleared successfully',
        });
    } catch (error) {
        console.error('Clear cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error clearing cart',
            error: error.message,
        });
    }
};

module.exports = {
    getCartByUserId,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
};
