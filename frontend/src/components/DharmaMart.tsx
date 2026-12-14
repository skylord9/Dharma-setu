import { httpClient, formatError } from '../services/httpClient';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Icon } from './Icon';
import * as api from '../services/apiService';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Product, Language } from '../types';

export const DharmaMart = ({ t, language, checkoutOpen }: { t: any, language: Language, checkoutOpen: boolean }) => {
    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState<any[]>([]);
    const cartDialog = useRef<HTMLDialogElement>(null);
    const reduceMotion = useReducedMotion();
    const [checkoutError, setCheckoutError] = useState('');
    const openCart = () => {
        setCheckoutError('');
        cartDialog.current?.showModal();
    };
    const closeCart = () => cartDialog.current?.close();
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const data = await api.getProducts(language);
                setProducts(data);
            } catch (error) {
                console.error("Error fetching products:", error);
                addToast("Failed to load divine products.", "error");
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [language, addToast]);

    const categories = useMemo(() => ['All', ...Array.from(new Set(products.map(p => p.type)))], [products]);
    
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesCategory = selectedCategory === 'All' || p.type === selectedCategory;
            const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                 p.desc.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [products, selectedCategory, searchQuery]);

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                addToast(t.martAddedAnother.replace('{name}', product.name), "info");
                return prev.map(item => item.id === product.id ? { ...item, quantity: Math.min(99, item.quantity + 1) } : item);
            }
            addToast(t.martAddedToCollection.replace('{name}', product.name), "success");
            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const updateQuantity = (id: string | number, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQuantity = item.quantity + delta;
                return { ...item, quantity: Math.min(99, newQuantity) };
            }
            return item;
        }).filter(item => item.quantity > 0));
    };

    const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const handleCheckout = async () => {
        if (!checkoutOpen) {
            setCheckoutError('Dharma Mart orders are currently paused.');
            return;
        }
        if (!currentUser?.token) {
            setCheckoutError(t.loginToBook || 'Sign in to place your order.');
            return;
        }
        if (isCheckingOut || cart.length === 0) return;
        setCheckoutError('');
        setIsCheckingOut(true);
        try {
            for (const item of cart) {
                await httpClient.post('/api/bookings', {
                    type: 'mart',
                    itemId: item.id,
                    itemName: item.name,
                    cost: Math.round(item.price * 100) * item.quantity / 100,
                    details: { quantity: item.quantity },
                    tierName: 'Dharma Mart',
                }, { auth: 'required', token: currentUser.token });
                setCart(previous => previous.filter(product => product.id !== item.id));
            }
            setCart([]);
            closeCart();
            addToast(t.martOrderSuccess || "Your order has been blessed! We are preparing your items.", "success");
        } catch (error) {
            setCheckoutError(formatError(error, t.errorTryAgain));
        } finally {
            setIsCheckingOut(false);
        }
    };

    const auraRef = useRef<HTMLDivElement>(null);
    const heroImgRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (reduceMotion || !window.matchMedia('(pointer: fine)').matches) return;
        let frame = 0;
        const handleMove = (e: MouseEvent) => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                if (auraRef.current) {
                    const x = e.clientX - 300;
                    const y = e.clientY - 300;
                    auraRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
                }
                if (heroImgRef.current) {
                    const moveX = (e.clientX / window.innerWidth - 0.5) * 40;
                    const moveY = (e.clientY / window.innerHeight - 0.5) * 40;
                    heroImgRef.current.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) scale(1.1)`;
                }
            });
        };
        window.addEventListener('mousemove', handleMove, { passive: true });
        return () => {
            window.removeEventListener('mousemove', handleMove);
            cancelAnimationFrame(frame);
            auraRef.current?.style.removeProperty('transform');
            heroImgRef.current?.style.removeProperty('transform');
        };
    }, [reduceMotion]);

    useEffect(() => {
        if (reduceMotion || !window.matchMedia('(pointer: fine)').matches) return;
        const canvas = document.getElementById('particleCanvas') as HTMLCanvasElement;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        let particles: any[] = [];
        let animationFrameId: number;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        class Particle {
            x: number; y: number; size: number; speedX: number; speedY: number; opacity: number;
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 1.2;
                this.speedX = Math.random() * 0.3 - 0.15;
                this.speedY = Math.random() * 0.3 - 0.15;
                this.opacity = Math.random() * 0.2 + 0.1;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                if (this.x > canvas.width) this.x = 0;
                else if (this.x < 0) this.x = canvas.width;
                if (this.y > canvas.height) this.y = 0;
                else if (this.y < 0) this.y = canvas.height;
            }
            draw() {
                if (!ctx) return;
                ctx.fillStyle = `rgba(217, 119, 6, ${this.opacity})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const init = () => {
            const particleCount = window.innerWidth < 768 ? 15 : 40;
            particles = Array.from({ length: particleCount }, () => new Particle());
        };

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for(let i=0; i<particles.length; i++) {
                particles[i].update();
                particles[i].draw();
            }
            animationFrameId = requestAnimationFrame(animate);
        };

        window.addEventListener('resize', resize);
        resize();
        init();
        animate();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationFrameId);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        };
    }, [reduceMotion]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-6 bg-[#FAF5ED]">
                <div className="relative w-24 h-24 flex items-center justify-center">
                    <div className="absolute inset-0 border border-[#D4AF37]/30 rounded-full animate-ping"></div>
                    <Icon name="om" className="w-12 h-12 text-[#6B1717]" />
                </div>
                <div className="text-center space-y-2">
                    <p className="font-serif text-[#6B1717] text-xs tracking-widest uppercase font-bold">{t.unveilingOfferings}</p>
                    <div className="w-32 h-[1px] bg-[#E8DFC9] mx-auto"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen bg-[#FAF5ED] text-[#3B0F0F] overflow-x-hidden selection:bg-[#6B1717]/20 selection:text-[#3B0F0F]">
            {/* --- LAYER 0: IMMERSIVE AMBIENCE --- */}
            <canvas id="particleCanvas" className="fixed inset-0 pointer-events-none z-0 opacity-20 will-change-transform mix-blend-multiply" />
            
            {/* Divine Aura (Ref-based for 0 re-renders) */}
            <div 
                ref={auraRef}
                className="fixed w-[600px] h-[600px] bg-[#D4AF37]/[0.05] rounded-full blur-[120px] pointer-events-none z-0 mix-blend-multiply will-change-transform"
                style={{ top: 0, left: 0 }}
            />

            {/* --- LAYER 1: THE SANKALPA FEED (CSS Animation) --- */}
            <div className="relative z-[60] bg-[#FFFDF9] backdrop-blur-md border-b border-[#E8DFC9] py-2.5 overflow-hidden shadow-xs">
                <div className="flex animate-marquee whitespace-nowrap gap-20 text-[10px] font-bold uppercase tracking-[0.25em] text-[#7A6B58]">
                    {[1,2].map(i => (
                        <div key={i} className="flex items-center gap-20">
                            <span className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[#3B0F0F] font-semibold">Recent Sankalpa:</span> Rahul S. from Pune just booked a <span className="text-[#6B1717] font-bold">Sudarshana Homa</span>
                            </span>
                            <span className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                <span className="text-[#3B0F0F] font-semibold">Inventory Update:</span> Only <span className="text-[#6B1717] font-bold">2 Vedic Brass Shankus</span> left
                            </span>
                            <span className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                                <span className="text-[#3B0F0F] font-semibold">Community Impact:</span> <span className="text-[#2D5A27] font-bold">12,400kg</span> of floral waste upcycled
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* --- LAYER 2: CINEMATIC HERO --- */}
            <div className="relative h-[80vh] flex flex-col items-center justify-center overflow-hidden">
                <div ref={heroImgRef} className="absolute inset-[-10%] z-0 will-change-transform">
                    <img 
                        src="https://images.unsplash.com/photo-1606293926075-69a00dbfde81?q=80&w=2000&auto=format&fit=crop" 
                        alt="Background" 
                        className="w-full h-full object-cover opacity-[0.08] scale-110 sepia-[0.3]"
                        loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-paper/80 via-transparent to-paper"></div>
                </div>

                <div className="relative z-10 text-center px-6">
                    <motion.div
                        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.32, ease: "easeOut" }}
                        className="space-y-8"
                    >
                        {/* Farm to Faith Badge */}
                        <div className="flex items-center justify-center gap-3 mb-2">
                            <span className="farmer-badge">
                                🌾 Direct from Farmers
                            </span>
                            <span className="inline-block px-6 py-2 rounded-full bg-primary/5 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.4em] shadow-sm">
                                {t.divineMarketplace}
                            </span>
                        </div>
                        <h1 className="text-5xl md:text-7xl lg:text-[9vw] font-serif font-bold leading-[0.9] tracking-tight text-ink drop-shadow-sm">
                            Dharma <br/>
                            <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-[#00C853] via-[#2E7D32] to-primary relative">
                                Setu Mart
                                <span className="absolute -bottom-4 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#00C853]/50 to-transparent"></span>
                            </span>
                        </h1>
                        <p className="max-w-xl mx-auto text-stone-600 text-lg lg:text-xl font-medium leading-relaxed">
                            {t.martSubTitle}
                        </p>
                        
                        {/* Farmer Connect USP Strip */}
                        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                            {[
                                { icon: '🌾', label: 'Farmer Direct', color: '#00C853' },
                                { icon: '🔬', label: 'Lab Tested', color: '#2E7D32' },
                                { icon: '🧪', label: 'Satvik Certified', color: '#1B5E20' },
                                { icon: '🚚', label: '₹0 Middleman', color: '#00C853' },
                            ].map((usp, i) => (
                                <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/80 border border-stone-200/80 text-sm text-stone-700 shadow-sm">
                                    <span>{usp.icon}</span>
                                    <span className="font-semibold text-xs" style={{ color: usp.color }}>{usp.label}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col md:flex-row items-center justify-center gap-10 pt-6">
                            <button 
                                onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}
                                className="btn-primary px-12 py-5 text-[10px] uppercase tracking-[0.3em] font-bold shadow-lg flex items-center gap-4 group"
                            >
                                {t.exploreCollection}
                                <Icon name="arrow-right" className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                            
                            <div className="flex items-center gap-3 text-stone-600 font-serif font-bold uppercase tracking-wider text-[11px] border-l border-stone-200 pl-8">
                                <span className="text-xl">🌾</span>
                                <span className="text-left">Direct from Indian Farmers & Artisans<br/><span className="text-[10px] text-amber-700 font-sans font-semibold normal-case">100% Satvik Certified Purity</span></span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* --- LAYER 3: DIVINE REGISTRY --- */}
            <div className="sticky top-0 z-[70] bg-[#FFFDF9]/95 backdrop-blur-xl border-b border-[#E8DFC9] py-3.5 shadow-xs">
                <div className="container mx-auto px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-6">
                    <div className="flex-1 flex gap-2 overflow-x-auto hide-scrollbar w-full py-1">
                        {categories.map(cat => (
                            <button 
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`group relative px-5 py-2 rounded-full text-xs font-serif font-bold uppercase tracking-wider transition-all duration-300 flex-shrink-0 ${
                                    selectedCategory === cat 
                                        ? 'text-white bg-[#6B1717] shadow-sm' 
                                        : 'text-[#3B0F0F] bg-[#FAF5ED] border border-[#E8DFC9] hover:bg-[#F3ECE0]'
                                }`}
                            >
                                <span className="relative z-10 flex items-center gap-2">
                                    {cat === 'All' ? t.filterAll : cat}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        <div className="relative flex-1 lg:w-72">
                            <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C7A6B]" />
                            <input 
                                type="text" 
                                placeholder={t.martSearchPlaceholder}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-11 pr-5 py-2.5 rounded-full bg-[#FAF5ED] border border-[#E8DFC9] focus:border-[#6B1717] focus:bg-[#FFFDF9] outline-none transition-all text-xs font-serif text-[#3B0F0F] placeholder:text-[#8C7A6B]"
                            />
                        </div>
                        
                        <button 
                            onClick={openCart}
                            aria-label="Open cart"
                            aria-haspopup="dialog"
                            className="relative bg-[#FFFDF9] border border-[#E8DFC9] text-[#6B1717] p-2.5 rounded-full flex items-center justify-center hover:bg-[#FAF5ED] transition-all shadow-xs group"
                        >
                            <Icon name="shopping-bag" className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            {cart.length > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 bg-[#6B1717] text-white w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs">
                                    {cart.reduce((a, b) => a + b.quantity, 0)}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* --- LAYER 4: SACRED STORY --- */}
            <div className="py-20">
                <div className="container mx-auto px-6 lg:px-8 text-center">
                    <div className="max-w-3xl mx-auto">
                        <Icon name="lotus" className="w-10 h-10 text-[#6B1717] mx-auto mb-4" />
                        <span className="text-[#6B1717] text-xs font-serif font-bold uppercase tracking-widest mb-3 block">The Tradition of Sacred Craft</span>
                        <h2 className="text-3xl lg:text-5xl font-serif font-bold mb-4 text-[#3B0F0F] drop-shadow-xs">
                            Every item is a <span className="italic text-[#6B1717]">Sacred Story.</span>
                        </h2>
                        <p className="text-[#5D4037] text-base font-serif leading-relaxed">
                            Our artisans and farmers don't just harvest; they consecrate. Every element in the Dharma Setu Mart is certified, lab-tested, and verified to elevate your spiritual home.
                        </p>
                    </div>
                </div>
            </div>

            {/* --- LAYER 5: SANCTUARY GRID --- */}
            <main id="collection" className="container mx-auto px-6 lg:px-8 pb-32">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    <AnimatePresence mode="popLayout">
                        {filteredProducts.map((product) => (
                            <motion.div 
                                layout={!reduceMotion}
                                initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
                                transition={{ duration: reduceMotion ? 0 : 0.2 }}
                                key={product.id}
                                className="group relative bg-[#FFFDF9] rounded-3xl overflow-hidden shadow-xs hover:shadow-md border border-[#E8DFC9] hover:border-[#6B1717]/40 transition-all duration-300 flex flex-col h-full"
                            >
                                <div className="relative aspect-square overflow-hidden bg-[#FAF5ED]">
                                    <img 
                                        src={product.imageUrl} 
                                        alt={product.name} 
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                        loading="lazy"
                                    />
                                    
                                    {/* Badges */}
                                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                                        {product.featured && (
                                            <span className="px-3 py-1 bg-[#D4AF37]/20 text-[#8B2500] border border-[#D4AF37]/40 text-[9px] font-bold uppercase tracking-wider rounded-full shadow-xs flex items-center gap-1 font-serif">
                                                <Icon name="star" className="w-3 h-3 text-[#D4AF37]" /> Featured
                                            </span>
                                        )}
                                        <span className="px-3 py-1 bg-[#FFFDF9]/95 backdrop-blur text-[#3B0F0F] text-[9px] font-bold uppercase tracking-wider rounded-full border border-[#E8DFC9] shadow-xs w-fit font-serif">
                                            {product.type}
                                        </span>
                                    </div>
                                    
                                    <div className="absolute top-3 right-3">
                                        <div className="bg-[#FFFDF9]/95 backdrop-blur-md border border-[#E8DFC9] px-3 py-1 rounded-xl text-[#6B1717] font-serif font-bold shadow-xs flex items-center gap-1">
                                            <span className="text-xs text-[#8C7A6B]">₹</span>{product.price}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="p-5 flex flex-col flex-1">
                                    <h3 className="text-base font-serif font-bold text-[#3B0F0F] mb-1.5 leading-tight">{product.name}</h3>
                                    <p className="text-[#5D4037] text-xs mb-4 line-clamp-2 leading-relaxed flex-1">{product.desc}</p>
                                    
                                    <button 
                                        onClick={() => addToCart(product)}
                                        className="w-full py-2.5 bg-[#FAF5ED] text-[#6B1717] border border-[#6B1717]/30 font-serif font-bold uppercase tracking-wider text-[10px] rounded-full group-hover:bg-[#6B1717] group-hover:text-white transition-all duration-300 shadow-xs"
                                    >
                                        {t.martAddToCart}
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </main>

            {/* --- LAYER 6: THE SACRED CART (Performance Optimized) --- */}
            <dialog
                ref={cartDialog}
                aria-labelledby="mart-cart-title"
                onClick={event => {
                    if (event.target === event.currentTarget) closeCart();
                }}
                className="mart-cart fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-none bg-paper text-ink shadow-2xl backdrop:bg-black/45 sm:w-[450px]"
            >
                <div className="flex h-full flex-col">
                    <div className="p-6 border-b border-stone-200/50 flex justify-between items-center bg-white/50 backdrop-blur-md">
                        <div>
                            <h3 id="mart-cart-title" className="text-xl font-serif font-bold text-ink flex items-center gap-2">
                                <Icon name="shopping-bag" className="w-5 h-5 text-primary" />
                                Your Collection
                            </h3>
                        </div>
                        <button onClick={closeCart} aria-label="Close cart" className="p-2 hover:bg-stone-100 rounded-full text-stone-500 transition-colors">
                            <Icon name="x" className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-stone-400 space-y-4">
                                <Icon name="shopping-bag" className="w-16 h-16 opacity-20" />
                                <p className="text-sm font-medium">Your collection is empty.</p>
                                <button onClick={closeCart} className="text-primary font-bold text-xs uppercase tracking-widest hover:underline">Continue Browsing</button>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.id} className="flex gap-4 p-4 bg-white border border-stone-200 rounded-2xl shadow-sm group animate-fadeIn">
                                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-stone-100 flex-shrink-0">
                                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    </div>
                                    <div className="flex-1 flex flex-col justify-center">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className="font-bold text-sm text-ink line-clamp-1">{item.name}</h4>
                                            <button aria-label={`Remove ${item.name}`} disabled={isCheckingOut} onClick={() => updateQuantity(item.id, -item.quantity)} className="text-stone-400 hover:text-red-500 transition-colors">
                                                <Icon name="trash" className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <p className="text-xs text-stone-500 mb-3 font-medium">₹{item.price}</p>
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center bg-stone-50 border border-stone-200 rounded-lg p-0.5 shadow-inner">
                                                <button aria-label={`Decrease quantity of ${item.name}`} disabled={isCheckingOut} onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-white rounded text-stone-600 hover:text-primary hover:shadow-sm transition-all"><Icon name="minus" className="w-3 h-3" /></button>
                                                <span className="w-8 text-center text-xs font-bold text-ink">{item.quantity}</span>
                                                <button aria-label={`Increase quantity of ${item.name}`} disabled={isCheckingOut || item.quantity >= 99} onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-white rounded text-stone-600 hover:text-primary hover:shadow-sm transition-all"><Icon name="plus" className="w-3 h-3" /></button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {cart.length > 0 && (
                        <div className="p-6 bg-white border-t border-stone-200/50 shadow-[0_-10px_30px_rgba(0,0,0,0.02)] relative z-10">
                            <div className="flex justify-between items-center mb-2 text-sm">
                                <span className="text-stone-500 font-medium">Subtotal</span>
                                <span className="font-bold text-ink">₹{cartTotal}</span>
                            </div>
                            <div className="flex justify-between items-center mb-6 text-sm">
                                <span className="text-stone-500 font-medium">Delivery</span>
                                <span className="font-bold text-emerald-600">Free</span>
                            </div>
                            {checkoutError && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{checkoutError}</p>}
                            {!checkoutOpen && <p className="mb-3 text-sm text-stone-600">Ordering is currently paused.</p>}
                            <button
                                onClick={handleCheckout}
                                disabled={isCheckingOut || !checkoutOpen}
                                className="btn-primary disabled:opacity-50 w-full py-4 text-[12px]"
                            >
                                {isCheckingOut ? (
                                    <span role="status">Placing order…</span>
                                ) : (
                                    <>
                                        Place order • ₹{cartTotal}
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </dialog>

            <style>{`
                @keyframes cart-enter { from { opacity: 0; transform: translateX(16px); } }
                .mart-cart[open] { animation: cart-enter 180ms ease-out; }
                @media (prefers-reduced-motion: reduce) {
                    .mart-cart[open], .animate-marquee, .animate-fadeIn { animation: none !important; }
                }
                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-marquee { animation: marquee 60s linear infinite; }
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                .custom-scrollbar::-webkit-scrollbar { width: 5px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.03); border-radius: 20px; }
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fadeIn { animation: fadeIn 0.5s ease forwards; }
            `}</style>
        </div>
    );
};
