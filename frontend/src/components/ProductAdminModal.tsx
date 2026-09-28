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
                    className="bg-[#FFFDF9] rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col border border-[#E8DFC9]"
                >
                    <div className="flex justify-between items-center p-6 border-b border-[#E8DFC9] bg-[#FAF5ED]">
                        <h2 className="text-2xl font-bold font-serif text-[#3B0F0F] flex items-center gap-2">
                            <span>{initialData ? 'Refine Artifact' : 'Consecrate New Artifact'}</span>
                            <span className="text-sm text-[#D4AF37]">ॐ</span>
                        </h2>
                        <button onClick={onClose} className="p-2 text-[#7A6B58] hover:text-[#3B0F0F] hover:bg-[#E8DFC9]/40 rounded-full transition-all">
                            <Icon name="x" className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="p-6 md:p-8 overflow-y-auto flex-1 custom-scrollbar">
                        <form id="productForm" onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-bold text-[#6B1717] uppercase tracking-wider">Artifact Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] focus:border-[#6B1717] focus:ring-1 focus:ring-[#6B1717] outline-none transition-all text-[#3B0F0F] font-medium placeholder:text-[#8C7A6B]"
                                        placeholder="E.g., Vedic Brass Shanku"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-bold text-[#6B1717] uppercase tracking-wider">Divine Category</label>
                                    <select
                                        required
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] focus:border-[#6B1717] focus:ring-1 focus:ring-[#6B1717] outline-none transition-all text-[#3B0F0F] font-medium cursor-pointer"
                                    >
                                        <option value="Idols">Idols / Murthis</option>
                                        <option value="Homa Kits">Homa Kits</option>
                                        <option value="Pooja Kits">Pooja Kits</option>
                                        <option value="Pooja Materials">Pooja Materials</option>
                                        <option value="Temple Needs">Temple Needs</option>
                                        <option value="Organic Produce">Organic Fruits & Veggies</option>
                                        <option value="Organic Snacks">Organic Snacks</option>
                                        <option value="Staples">Rice & Pulses</option>
                                        <option value="Oils">Cold Pressed Oils</option>
                                        <option value="Dhoop & Incense">Dhoop & Incense</option>
                                        <option value="Bio Enzymes">Bio Enzymes</option>
                                        <option value="Paintings">Paintings</option>
                                        <option value="Books">Sacred Books</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-bold text-[#6B1717] uppercase tracking-wider">Price (₹)</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                                        className="w-full px-4 py-3 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] focus:border-[#6B1717] focus:ring-1 focus:ring-[#6B1717] outline-none transition-all text-[#3B0F0F] font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-bold text-[#8C7A6B] uppercase tracking-wider">Original Price (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.originalPrice || ''}
                                        onChange={e => setFormData({ ...formData, originalPrice: e.target.value ? Number(e.target.value) : undefined })}
                                        className="w-full px-4 py-3 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] focus:border-[#6B1717] focus:ring-1 focus:ring-[#6B1717] outline-none transition-all text-[#7A6B58] font-medium"
                                        placeholder="Discounted from..."
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-[11px] font-bold text-[#6B1717] uppercase tracking-wider">Image Manifestation (URL)</label>
                                <input
                                    type="url"
                                    required
                                    value={formData.imageUrl}
                                    onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] focus:border-[#6B1717] focus:ring-1 focus:ring-[#6B1717] outline-none transition-all text-[#3B0F0F] font-medium placeholder:text-[#8C7A6B]"
                                    placeholder="https://images.unsplash.com/photo-..."
                                />
                                {formData.imageUrl && (
                                    <div className="mt-3 w-32 h-32 rounded-2xl overflow-hidden border border-[#E8DFC9] shadow-md">
                                        <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="block text-[11px] font-bold text-[#6B1717] uppercase tracking-wider">Sacred Narrative</label>
                                <textarea
                                    required
                                    rows={3}
                                    value={formData.desc}
                                    onChange={e => setFormData({ ...formData, desc: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] focus:border-[#6B1717] focus:ring-1 focus:ring-[#6B1717] outline-none transition-all text-[#3B0F0F] font-medium placeholder:text-[#8C7A6B] resize-none"
                                    placeholder="Tell the story and sanctity of this artifact..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-bold text-[#6B1717] uppercase tracking-wider">Artifact Tag</label>
                                    <input
                                        type="text"
                                        value={formData.tag || ''}
                                        onChange={e => setFormData({ ...formData, tag: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] focus:border-[#6B1717] focus:ring-1 focus:ring-[#6B1717] outline-none transition-all text-[#3B0F0F] font-medium"
                                        placeholder="e.g., Best Seller, Lab Tested"
                                    />
                                </div>
                                <div className="flex items-center space-x-3 pt-6">
                                    <div 
                                        onClick={() => setFormData({ ...formData, featured: !formData.featured })}
                                        className={`w-12 h-7 rounded-full p-1 cursor-pointer transition-all duration-300 ${formData.featured ? 'bg-[#6B1717]' : 'bg-[#E8DFC9]'}`}
                                    >
                                        <motion.div 
                                            animate={{ x: formData.featured ? 20 : 0 }}
                                            className="w-5 h-5 bg-white rounded-full shadow-sm"
                                        />
                                    </div>
                                    <label className="text-xs font-serif font-bold text-[#3B0F0F] uppercase tracking-wide cursor-pointer select-none">
                                        Spotlight in Sanctuary
                                    </label>
                                </div>
                            </div>
                        </form>
                    </div>

                    <div className="p-6 border-t border-[#E8DFC9] bg-[#FAF5ED] flex justify-end gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 rounded-full font-serif font-bold text-[#7A6B58] uppercase tracking-wider text-xs hover:text-[#3B0F0F] transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            form="productForm"
                            className="px-8 py-2.5 rounded-full font-serif font-bold text-white bg-[#6B1717] hover:bg-[#8B2500] uppercase tracking-wider text-xs transition-all shadow-md"
                        >
                            {initialData ? 'Update Artifact' : 'Consecrate Artifact'}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};
