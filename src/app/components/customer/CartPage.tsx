import { useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { ArrowLeft, Plus, Minus, Trash2, Clock, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useStore } from "../../store";

export function CartPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { tableNumber = null } = location.state || {};
  
  // Use global store instead of local state
  const { cart, menuItems, addToCart, removeFromCart, deleteFromCart, clearCart, placeOrder } = useStore();

  const [customerName, setCustomerName] = useState("");

  const cartItems = Object.entries(cart).map(([itemId, quantity]) => {
    const item = menuItems.find((i: any) => i.id === itemId);
    return { ...item, quantity };
  });

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);
  // Fix floating point precision
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  const placeOrderHandler = () => {
    if (!customerName.trim()) {
      alert("Please enter your name to place the order");
      return;
    }

    const orderId = placeOrder({
      tableNumber: tableNumber || "0",
      customerName: customerName.trim(),
      items: cartItems as any,
      total,
    });
    
    clearCart();
    navigate(`/order-tracking?table=${tableNumber || "0"}`);
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-beige via-background to-secondary flex items-center justify-center p-4">
        <div className="text-center glass-strong p-8 rounded-3xl shadow-xl max-w-sm w-full">
          <div className="size-20 bg-coffee-brown/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="size-10 text-coffee-brown" />
          </div>
          <h2 className="text-2xl font-bold text-coffee-brown mb-2">Your Cart is Empty</h2>
          <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your cart yet.</p>
          <button
            onClick={() => navigate("/menu" + (tableNumber ? `?table=${tableNumber}` : ''))}
            className="w-full py-3 bg-coffee-brown text-white rounded-full font-semibold hover:bg-coffee-brown/90 shadow-lg hover:shadow-xl transition-all"
          >
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-beige via-background to-secondary pb-32 md:pb-12">
      {/* Header */}
      <div className="glass sticky top-0 z-40 border-b border-border/50">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-3 md:gap-4">
               <button onClick={() => navigate(-1)} className="text-coffee-brown hover:bg-coffee-brown/10 rounded-full p-2 transition-colors">
                 <ArrowLeft className="size-6" />
               </button>
               <h1 className="text-xl md:text-2xl font-bold text-coffee-brown">Your Cart</h1>
             </div>
             {tableNumber && (
               <div className="px-4 py-1.5 glass-strong rounded-full border-2 border-coffee-brown/30">
                 <span className="text-xs text-muted-foreground">Table </span>
                 <span className="text-base font-bold text-coffee-brown">{tableNumber}</span>
               </div>
             )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 md:py-8 max-w-3xl">
        <div className="flex flex-col lg:flex-row gap-6 md:gap-8">
           {/* Cart Items List */}
           <div className="flex-1 space-y-4">
              <h2 className="font-semibold text-lg text-coffee-brown mb-2 pl-2">Order Items</h2>
              <AnimatePresence>
                {cartItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="glass-strong rounded-2xl p-4 flex gap-4 items-center"
                  >
                    <div className="size-20 md:size-24 rounded-xl overflow-hidden shadow-sm flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between h-full py-1">
                      <div>
                        <h3 className="font-semibold text-base md:text-lg text-coffee-brown mb-1 truncate">{item.name}</h3>
                        <p className="text-xs md:text-sm text-muted-foreground line-clamp-1">{item.description}</p>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <span className="font-bold text-base md:text-lg text-coffee-brown">₹{item.price}</span>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 md:gap-2 bg-coffee-brown rounded-full px-2 py-1 shadow-sm">
                            <button onClick={() => removeFromCart(item.id)} className="text-white hover:scale-110 p-1 transition-transform">
                              <Minus className="size-4 md:size-5" />
                            </button>
                            <span className="text-white font-semibold min-w-[24px] text-center text-sm md:text-base">{item.quantity}</span>
                            <button onClick={() => addToCart(item.id)} className="text-white hover:scale-110 p-1 transition-transform">
                              <Plus className="size-4 md:size-5" />
                            </button>
                          </div>
                          <button onClick={() => deleteFromCart(item.id)} className="text-destructive hover:bg-destructive/10 rounded-full p-2 transition-colors">
                            <Trash2 className="size-5 md:size-6" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
           </div>

           {/* Checkout Sidebar */}
           <div className="lg:w-80 w-full shrink-0">
              <div className="sticky top-24 space-y-4 md:space-y-6">
                 {/* Customer Name */}
                 <div className="glass-strong rounded-2xl p-5 md:p-6 shadow-sm">
                   <h2 className="font-semibold text-lg text-coffee-brown mb-3">Your Details</h2>
                   <input
                     type="text"
                     value={customerName}
                     onChange={(e) => setCustomerName(e.target.value)}
                     placeholder="Enter your full name"
                     className="w-full px-4 py-3 glass rounded-xl focus:outline-none focus:ring-2 focus:ring-coffee-brown border border-border/50 text-coffee-brown placeholder:text-muted-foreground"
                   />
                   <p className="text-xs text-muted-foreground mt-3">Required so staff can identify your order at the counter or table.</p>
                 </div>

                 {/* Order Summary */}
                 <div className="glass-strong rounded-2xl p-5 md:p-6 shadow-sm">
                   <h2 className="font-semibold text-lg text-coffee-brown mb-4">Order Summary</h2>
                   <div className="space-y-3 mb-5">
                     <div className="flex justify-between text-sm md:text-base">
                       <span className="text-muted-foreground">Subtotal</span>
                       <span className="font-semibold text-coffee-brown">₹{subtotal.toFixed(2)}</span>
                     </div>
                     <div className="flex justify-between text-sm md:text-base">
                       <span className="text-muted-foreground">Tax (5%)</span>
                       <span className="font-semibold text-coffee-brown">₹{tax.toFixed(2)}</span>
                     </div>
                     <div className="h-px bg-border/80 my-2"></div>
                     <div className="flex justify-between items-end">
                       <span className="font-semibold text-coffee-brown">Total</span>
                       <span className="font-bold text-2xl text-coffee-brown">₹{total.toFixed(2)}</span>
                     </div>
                   </div>

                   <div className="flex items-start gap-3 text-sm text-muted-foreground mb-4 bg-white/40 p-3 rounded-xl">
                     <Clock className="size-5 text-coffee-brown shrink-0 mt-0.5" />
                     <span className="leading-tight">Estimated preparation time: <strong>5-10 minutes</strong></span>
                   </div>

                   <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                     <p className="text-sm text-blue-800 flex items-start gap-2 leading-tight">
                       <ShoppingBag className="size-4 shrink-0 mt-0.5" />
                       <span>Payment will be collected after delivery via Cash, UPI, or Split Payment.</span>
                     </p>
                   </div>
                 </div>

                 {/* Mobile Fixed Place Order Button (and desktop normal button) */}
                 <div className="fixed bottom-0 left-0 right-0 p-4 glass border-t border-border/50 lg:static lg:p-0 lg:bg-transparent lg:border-none z-50">
                    <button
                      onClick={placeOrderHandler}
                      className="w-full py-4 bg-coffee-brown text-white rounded-full font-bold text-lg hover:bg-coffee-brown/90 transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-3"
                    >
                      <span>Place Order</span>
                      <span className="size-1.5 rounded-full bg-white/50"></span>
                      <span>₹{total.toFixed(2)}</span>
                    </button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
