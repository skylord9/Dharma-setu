import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Icon } from './Icon';
import { Product } from '../types';

interface ProductAdminModalProps {
    initialData?: Product;
    onSubmit: (data: any) => void;
    onClose: () => void;
}

export const ProductAdminModal = ({ initialData, onSubmit, onClose }: ProductAdminModalProps) => {
    const [formData, setFormData] = useState<Partial<Product>>(initialData || {
        name: '',
        price: 0,
        desc: '',
        type: 'Idols',
        imageUrl: '',
        tag: '',
        featured: false
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({ ...formData, price: Number(formData.price), originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined });
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/80 backdrop-blur-sm"
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    className="bg-[#0a0a0a] rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col border border-white/5"
                >
                    <div className="flex justify-between items-center p-8 border-b border-white/5 bg-[#0f0f0f]">
                        <h2 className="text-3xl font-bold font-serif text-white italic">
                            {initialData ? 'Refine Artifact' : 'Consecrate New Artifact'}
                        </h2>
                        <button onClick={onClose} className="p-3 text-stone-600 hover:text-white hover:bg-white/5 rounded-full transition-all">
                            <Icon name="x" className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
                        <form id="productForm" onSubmit={handleSubmit} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="block text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Artifact Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-amber-500/50 outline-none transition-all text-white font-bold placeholder:text-stone-800"
                                        placeholder="E.g., Vedic Brass Shanku"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="block text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Divine Category</label>
                                    <select
                                        required
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                        className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-amber-500/50 outline-none transition-all text-white font-bold appearance-none cursor-pointer"
                                    >
                                        <option value="Idols" className="bg-[#0a0a0a]">Idols / Murthis</option>
                                        <option value="Homa Kits" className="bg-[#0a0a0a]">Homa Kits</option>
                                        <option value="Pooja Kits" className="bg-[#0a0a0a]">Pooja Kits</option>
                                        <option value="Pooja Materials" className="bg-[#0a0a0a]">Pooja Materials</option>
                                        <option value="Temple Needs" className="bg-[#0a0a0a]">Temple Needs</option>
                                        <option value="Organic Produce" className="bg-[#0a0a0a]">Organic Fruits & Veggies</option>
                                        <option value="Organic Snacks" className="bg-[#0a0a0a]">Organic Snacks</option>
                                        <option value="Staples" className="bg-[#0a0a0a]">Rice & Pulses</option>
                                        <option value="Oils" className="bg-[#0a0a0a]">Cold Pressed Oils</option>
                                        <option value="Dhoop & Incense" className="bg-[#0a0a0a]">Dhoop & Incense</option>
                                        <option value="Bio Enzymes" className="bg-[#0a0a0a]">Bio Enzymes</option>
                                        <option value="Paintings" className="bg-[#0a0a0a]">Paintings</option>
                                        <option value="Books" className="bg-[#0a0a0a]">Sacred Books</option>
                                    </select>
                                </div>
                                <div className="space-y-3">
                                    <label className="block text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Price (₹)</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                                        className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-amber-500/50 outline-none transition-all text-white font-bold"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="block text-[10px] font-black text-stone-500 uppercase tracking-[0.2em]">Original Price (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.originalPrice || ''}
                                        onChange={e => setFormData({ ...formData, originalPrice: e.target.value ? Number(e.target.value) : undefined })}
                                        className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-amber-500/50 outline-none transition-all text-stone-400 font-bold"
                                        placeholder="Discounted from..."
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Image Manifestation (URL)</label>
                                <input
                                    type="url"
                                    required
                                    value={formData.imageUrl}
                                    onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                                    className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-amber-500/50 outline-none transition-all text-white font-bold placeholder:text-stone-800"
                                    placeholder="https://images.unsplash.com/photo-..."
                                />
                                {formData.imageUrl && (
                                    <div className="mt-4 w-40 h-40 rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl">
                                        <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover opacity-80" />
                                    </div>
                                )}
                            </div>

                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Sacred Narrative</label>
                                <textarea
                                    required
                                    rows={4}
                                    value={formData.desc}
                                    onChange={e => setFormData({ ...formData, desc: e.target.value })}
                                    className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-amber-500/50 outline-none transition-all text-white font-medium placeholder:text-stone-800 resize-none"
                                    placeholder="Tell the story of this artifact..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="block text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Artifact Tag</label>
                                    <input
                                        type="text"
                                        value={formData.tag || ''}
                                        onChange={e => setFormData({ ...formData, tag: e.target.value })}
                                        className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-amber-500/50 outline-none transition-all text-white font-bold"
                                        placeholder="e.g., Best Seller"
                                    />
                                </div>
                                <div className="flex items-center space-x-4 pt-10">
                                    <div 
                                        onClick={() => setFormData({ ...formData, featured: !formData.featured })}
                                        className={`w-14 h-8 rounded-full p-1 cursor-pointer transition-all duration-300 ${formData.featured ? 'bg-amber-600' : 'bg-white/10'}`}
                                    >
                                        <motion.div 
                                            animate={{ x: formData.featured ? 24 : 0 }}
                                            className="w-6 h-6 bg-white rounded-full shadow-lg"
                                        />
                                    </div>
                                    <label className="text-[11px] font-black text-white uppercase tracking-widest cursor-pointer select-none">
                                        Spotlight in Sanctuary
                                    </label>
                                </div>
                            </div>
                        </form>
                    </div>

                    <div className="p-8 border-t border-white/5 bg-[#0f0f0f] flex justify-end gap-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-8 py-4 rounded-2xl font-black text-stone-500 uppercase tracking-widest text-[10px] hover:text-white transition-all"
                        >
                            Abandon
                        </button>
                        <button
                            type="submit"
                            form="productForm"
                            className="px-10 py-4 rounded-2xl font-black text-black bg-white uppercase tracking-widest text-[10px] hover:bg-amber-500 transition-all shadow-2xl shadow-white/5"
                        >
                            {initialData ? 'Update Artifact' : 'Invoke Artifact'}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};
