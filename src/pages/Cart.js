import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService, paymentService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import BudgetTracker from '../components/BudgetTracker';

const Cart = () => {
  const { cart, addToCart, removeFromCart, clearCart } = useCart();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const [orderNotes, setOrderNotes] = useState('');
  const [orderNotesError, setOrderNotesError] = useState('');
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
  });

  const UPI_RECEIVER_NUMBER = '7418317115';
  const UPI_RECEIVER_NAME = 'NK Grocery';

  const getUpiPaymentLink = () =>
    paymentService.createUpiLink({
      amount: cart?.totalPrice || 0,
      orderId: 'GROCERY-DEMO',
      note: 'Grocery order payment',
    });

  const validateOrderNotes = (value) => {
    const trimmedValue = value.trim();
    if (!trimmedValue) return '';
    if (trimmedValue.length > 500) return 'Special instructions are invalid. Maximum 500 characters allowed.';
    if (!/^[a-zA-Z0-9\s.,!?\-'"()/:&]*$/.test(trimmedValue)) {
      return 'Special instructions are invalid. Use only letters, numbers, spaces, and basic punctuation.';
    }
    return '';
  };

  const handleRemove = async (productId) => {
    if (token) await removeFromCart(productId);
  };

  const handleQuantityChange = async (productId, currentQuantity, delta) => {
    if (!token) {
      alert('Please login to update your cart');
      navigate('/login');
      return;
    }
    if (delta === -1 && currentQuantity === 1) {
      await removeFromCart(productId);
      return;
    }
    await addToCart(productId, delta);
  };

  const handleCheckout = async () => {
    if (!token) {
      alert('Please login to place an order');
      navigate('/login');
      return;
    }
    setShowCheckout(true);
  };

  const openUpiApp = () => {
    window.location.href = getUpiPaymentLink();
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    const notesValidationError = validateOrderNotes(orderNotes);
    if (notesValidationError) {
      setOrderNotesError(notesValidationError);
      alert(notesValidationError);
      return;
    }

    if (paymentMethod === 'upi') {
      const confirmed = window.confirm(
        `Confirm only after paying ₹${cart.totalPrice} to ${UPI_RECEIVER_NUMBER} using GPay, PhonePe, Paytm, or any UPI app.\n\nThis is a demo confirmation and does not verify bank payment automatically.`
      );
      if (!confirmed) return;
    }

    setLoading(true);
    try {
      const response = await orderService.createOrder(
        shippingAddress,
        paymentMethod,
        orderNotes,
        paymentMethod === 'upi'
          ? {
              receiverNumber: UPI_RECEIVER_NUMBER,
              receiverName: UPI_RECEIVER_NAME,
              upiIntent: getUpiPaymentLink(),
              paymentStatus: 'paid_demo',
              verificationMode: 'Customer clicked I Have Paid',
            }
          : { paymentStatus: 'pending_cod' }
      );
      const createdOrder = response.data;
      alert(paymentMethod === 'upi' ? 'Payment marked as paid. Order placed successfully!' : 'Order placed successfully!');
      clearCart();
      navigate('/payment-complete', { state: { orderId: createdOrder._id } });
    } catch (error) {
      alert(error.message || error.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="p-6 mx-auto" style={{ maxWidth: '56rem' }}>
        <h2 className="text-3xl font-bold text-primary mb-2 text-center">Your Cart is Empty</h2>
        <p className="text-gray-600 text-center">Add some products to your cart</p>
        <BudgetTracker totalAmount={0} />
      </div>
    );
  }

  if (showCheckout) {
    return (
      <div className="p-6 mx-auto" style={{ maxWidth: '42rem' }}>
        <h2 className="text-3xl font-bold text-primary mb-6">Checkout</h2>
        <form onSubmit={handlePlaceOrder}>
          <div className="bg-light p-6 rounded-lg mb-6">
            <h3 className="text-xl font-bold text-primary mb-4">Shipping Address</h3>
            <div className="mb-4">
              <label className="input-label">Street Address</label>
              <input type="text" required value={shippingAddress.street} onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })} className="input-field" />
            </div>
            <div className="mb-4">
              <label className="input-label">City</label>
              <input type="text" required value={shippingAddress.city} onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })} className="input-field" />
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="input-label">State</label>
                <input type="text" required value={shippingAddress.state} onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="input-label">ZIP Code</label>
                <input type="text" required value={shippingAddress.zipCode} onChange={(e) => setShippingAddress({ ...shippingAddress, zipCode: e.target.value })} className="input-field" />
              </div>
            </div>
          </div>

          <div className="bg-light p-6 rounded-lg mb-6">
            <h3 className="text-xl font-bold text-primary mb-4">Special Instructions for Shopkeeper</h3>
            <p className="text-sm text-gray-500 mb-3">Add any special requests for your order.</p>
            <textarea
              value={orderNotes}
              onChange={(e) => {
                const value = e.target.value;
                setOrderNotes(value);
                setOrderNotesError(validateOrderNotes(value));
              }}
              placeholder="Enter your special instructions here..."
              className="input-field w-100"
              style={{ height: '6rem', resize: 'none' }}
              maxLength={500}
            />
            {orderNotesError && <p className="text-danger text-sm mt-1 font-semibold">{orderNotesError}</p>}
            <p className="text-xs text-gray-500 mt-1">{orderNotes.length}/500 characters</p>
          </div>

          <div className="bg-light p-6 rounded-lg mb-6">
            <h3 className="text-xl font-bold text-primary mb-4">Payment Method</h3>
            <div className="d-flex flex-column gap-3">
              <label className="d-flex align-center p-2 rounded" style={{ cursor: 'pointer', backgroundColor: 'var(--color-surface)' }}>
                <input type="radio" value="cash_on_delivery" checked={paymentMethod === 'cash_on_delivery'} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-3" />
                <span>Cash on Delivery (COD)</span>
              </label>
              <label className="d-flex align-center p-2 rounded" style={{ cursor: 'pointer', backgroundColor: 'var(--color-surface)' }}>
                <input type="radio" value="upi" checked={paymentMethod === 'upi'} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-3" />
                <span>UPI Payment - GPay / PhonePe / Paytm</span>
              </label>
            </div>

            {paymentMethod === 'upi' && (
              <div className="mt-4 p-4 rounded-lg" style={{ background: '#ecfdf5', border: '1px solid #bbf7d0' }}>
                <p className="font-bold text-success mb-2">Pay to mobile number: {UPI_RECEIVER_NUMBER}</p>
                <p className="text-sm text-gray-600 mb-3">Amount: ₹{cart.totalPrice} | Receiver: {UPI_RECEIVER_NAME}</p>
                <div className="d-flex flex-wrap gap-2">
                  <button type="button" onClick={openUpiApp} className="btn btn-primary">Open GPay / UPI</button>
                  <a href={getUpiPaymentLink()} className="btn" style={{ backgroundColor: '#5f259f', color: 'white' }}>PhonePe / Paytm</a>
                </div>
                <p className="text-xs text-gray-500 mt-3">After completing payment, click the final button below. This demo stores payment as paid after confirmation.</p>
              </div>
            )}
          </div>

          <BudgetTracker totalAmount={cart.totalPrice || 0} />

          <div className="bg-light p-6 rounded-lg mb-6">
            <p className="font-bold mb-2">Order Summary</p>
            <p className="mb-2">Items: {cart.totalItems}</p>
            <p className="text-2xl font-bold text-primary">Total: ₹{cart.totalPrice}</p>
          </div>

          <div className="d-flex gap-4">
            <button type="button" onClick={() => setShowCheckout(false)} className="btn flex-1" style={{ padding: '0.75rem 1.5rem', backgroundColor: '#9ca3af', color: 'white' }}>Back to Cart</button>
            <button type="submit" disabled={loading || !!orderNotesError} className="btn btn-primary flex-1" style={{ padding: '0.75rem 1.5rem', opacity: loading || !!orderNotesError ? 0.5 : 1, cursor: loading || !!orderNotesError ? 'not-allowed' : 'pointer' }}>
              {loading ? 'Placing Order...' : paymentMethod === 'upi' ? 'I Have Paid & Place Order' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="p-6 mx-auto" style={{ maxWidth: '56rem' }}>
      <h2 className="text-3xl font-bold text-primary mb-6">Shopping Cart</h2>
      <BudgetTracker totalAmount={cart.totalPrice || 0} />

      <div className="d-flex flex-column gap-4 mb-6">
        {cart.items.map((item) => (
          <div key={item.productId && item.productId._id ? item.productId._id : item.productId} className="card d-flex justify-between align-center">
            <div>
              <h4 className="font-bold text-primary text-lg">{item.productId && item.productId.name ? item.productId.name : 'Product'}</h4>
              <p className="text-gray-600 text-sm mb-2">Price per unit: <span className="font-semibold text-success">₹{item.price}</span></p>
              <div className="d-flex align-center gap-2 mb-2">
                <span className="text-sm text-gray-600 mr-2">Quantity:</span>
                <button type="button" onClick={() => handleQuantityChange(item.productId && item.productId._id ? item.productId._id : item.productId, item.quantity, -1)} className="btn btn-light" style={{ minWidth: '2.25rem', padding: '0.3rem 0.5rem' }}>-</button>
                <span className="font-semibold text-md" style={{ minWidth: '2rem', textAlign: 'center' }}>{item.quantity}</span>
                <button type="button" onClick={() => handleQuantityChange(item.productId && item.productId._id ? item.productId._id : item.productId, item.quantity, 1)} className="btn btn-primary" style={{ minWidth: '2.25rem', padding: '0.3rem 0.5rem' }}>+</button>
              </div>
              <p className="text-md text-gray-700">Line total: <span className="font-bold text-primary">₹{(item.price * item.quantity).toFixed(2)}</span></p>
            </div>
            <button onClick={() => handleRemove(item.productId && item.productId._id ? item.productId._id : item.productId)} className="btn btn-danger">Remove</button>
          </div>
        ))}
      </div>

      <div className="bg-light p-6 rounded-lg text-xl font-bold text-primary mb-6">Total: ₹{cart.totalPrice || 0}</div>
      <button onClick={handleCheckout} disabled={loading} className="btn btn-primary w-100" style={{ padding: '0.75rem', fontSize: '1.125rem', opacity: loading ? 0.5 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
        {loading ? 'Processing...' : 'Proceed to Checkout'}
      </button>
    </div>
  );
};

export default Cart;
