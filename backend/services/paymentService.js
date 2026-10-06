import crypto from 'crypto';
import db from '../db.js';
import { bookingsRepo, activityRepo } from '../repositories/index.js';
import { ValidationError, NotFoundError, AuthenticationError } from '../middleware/responseHandler.js';
import logger from '../logger.js';

// Ephemeral order registry (in production backed by DB table 'payments' or 'orders')
const orderStore = new Map();

export const paymentService = {
    /**
     * Creates a payment order with server-verified amount.
     * Prevents client-side price tampering by computing amount from the DB catalog.
     */
    async createOrder({ bookingId, type, itemId, tierName, currency = 'INR' }, user) {
        if (!type || !itemId) {
            throw new ValidationError('type and itemId are required to create a payment order');
        }

        // Look up price from catalog
        let amount = 0;
        if (type === 'pooja') {
            const poojas = await db.read('poojas');
            const item = poojas?.find(p => Number(p.id) === Number(itemId));
            if (!item) throw new NotFoundError('Pooja');
            amount = Number(item.cost || 0);
        } else if (type === 'darshan') {
            const temples = await db.read('temples');
            const item = temples?.find(t => Number(t.id) === Number(itemId));
            if (!item) throw new NotFoundError('Temple');
            amount = Number(item.estimatedCost || 0);
        } else if (type === 'yatra') {
            const yatras = await db.read('yatras');
            const item = yatras?.find(y => Number(y.id) === Number(itemId));
            if (!item) throw new NotFoundError('Yatra');
            if (tierName && item.tiers) {
                const tier = item.tiers.find(t => t.name === tierName || t.tierName === tierName);
                amount = Number(tier?.price || tier?.cost || 0);
            }
        } else if (type === 'mart') {
            const products = await db.read('products');
            const item = products?.find(p => Number(p.id) === Number(itemId));
            if (!item) throw new NotFoundError('Product');
            amount = Number(item.price || 0);
        }

        if (amount <= 0) {
            throw new ValidationError('Could not determine valid order amount');
        }

        const orderId = `order_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
        const orderData = {
            orderId,
            userId: user.id,
            bookingId: bookingId || null,
            type,
            itemId,
            tierName: tierName || null,
            amount,
            currency,
            status: 'created',
            createdAt: new Date().toISOString(),
        };

        orderStore.set(orderId, orderData);

        logger.info({ orderId, userId: user.id, amount, type }, 'Payment order created with server-verified amount');

        return {
            orderId,
            amount,
            currency,
            key: process.env.RAZORPAY_KEY_ID || 'rzp_test_public_key',
        };
    },

    /**
     * Verifies payment signature (HMAC-SHA256) sent back from the payment gateway.
     */
    async verifyPayment({ orderId, paymentId, signature }) {
        if (!orderId || !paymentId || !signature) {
            throw new ValidationError('orderId, paymentId, and signature are required');
        }

        const order = orderStore.get(orderId);
        if (!order) {
            throw new NotFoundError('Payment order');
        }

        // Secret key used to verify payment provider signature
        const secret = process.env.PAYMENT_SECRET_KEY || process.env.JWT_SECRET || 'fallback_payment_secret';
        const expectedSignature = crypto
            .createHmac('sha256', secret)
            .update(`${orderId}|${paymentId}`)
            .digest('hex');

        // Compare signatures in constant time to prevent timing attacks
        const sigBuf = Buffer.from(signature, 'utf8');
        const expBuf = Buffer.from(expectedSignature, 'utf8');

        if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
            logger.warn({ orderId, paymentId }, 'Payment signature verification failed — possible forgery attempt');
            throw new ValidationError('Invalid payment signature');
        }

        order.status = 'paid';
        order.paymentId = paymentId;
        order.paidAt = new Date().toISOString();

        // Update booking status if linked
        if (order.bookingId) {
            const booking = await bookingsRepo.findById(order.bookingId);
            if (booking) {
                await bookingsRepo.update(order.bookingId, { paymentStatus: 'paid', paymentId });
            }
        }

        await activityRepo.insert({
            type: 'payment',
            message: `Payment of ₹${order.amount} verified for order ${orderId}`,
            userId: order.userId,
            timestamp: new Date().toISOString(),
        });

        logger.info({ orderId, paymentId, amount: order.amount }, 'Payment verified successfully');

        return {
            success: true,
            orderId,
            paymentId,
            status: 'paid',
            amount: order.amount,
        };
    },

    /**
     * Verifies and handles incoming webhook from payment processor (e.g. Razorpay / Stripe).
     */
    async handleWebhook(rawBody, signatureHeader) {
        const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET || process.env.WEBHOOK_SIGNING_SECRET;
        if (!webhookSecret) {
            logger.warn('Payment webhook received but PAYMENT_WEBHOOK_SECRET is not configured');
            throw new ValidationError('Webhook verification not configured');
        }

        if (!signatureHeader) {
            throw new AuthenticationError('Missing webhook signature header');
        }

        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody))
            .digest('hex');

        const sigBuf = Buffer.from(signatureHeader, 'utf8');
        const expBuf = Buffer.from(expectedSignature, 'utf8');

        if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
            logger.warn('Invalid payment webhook signature received');
            throw new AuthenticationError('Invalid webhook signature');
        }

        return { received: true };
    }
};
