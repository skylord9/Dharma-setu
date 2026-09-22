import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { I18nContent, Pooja, Temple, PoojaBookingDetails, Language, Pandit, Booking } from '../types';
import { Icon } from './Icon';
import { DARSHAN_TIME_SLOTS } from '../constants';
import * as api from '../services/apiService';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { isPanditAvailable, parseDurationToMinutes, AvailabilityStatus } from '../utils/bookingUtils';

type Step = 'serviceType' | 'location' | 'date' | 'time' | 'pandit' | 'address' | 'confirm';

const STEP_ORDER: Step[] = ['serviceType', 'location', 'date', 'time', 'pandit', 'address', 'confirm'];

const STEP_LABELS: Record<Step, string> = {
    serviceType: 'Service',
    location: 'Location',
    date: 'Date',
    time: 'Time',
    pandit: 'Pandit',
    address: 'Address',
    confirm: 'Confirm',
};

export interface PoojaBookingModalProps {
    pooja: Pooja;
    temple?: Temple;
    t: I18nContent;
    onClose: () => void;
    onConfirm: (details: PoojaBookingDetails) => Promise<void>;
}

export const PoojaBookingModal = ({ pooja, temple, onClose, onConfirm, t }: PoojaBookingModalProps) => {

    const { currentUser } = useAuth();

    const getInitialState = useCallback(() => {
        if (pooja.isOnline && pooja.serviceType === 'General') {
            return { step: 'serviceType' as Step, type: null };
        }
        return { step: temple ? 'date' as Step : 'location' as Step, type: 'Offline' as 'Offline' | 'Online' };
    }, [pooja, temple]);

    const [step, setStep] = useState<Step>(() => getInitialState().step);
    const [serviceType, setServiceType] = useState<'Online' | 'Offline' | null>(() => getInitialState().type);

    const [city, setCity] = useState('');
    const [address, setAddress] = useState('');

    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    const [allPandits, setAllPandits] = useState<Pandit[]>([]);
    const [panditAvailability, setPanditAvailability] = useState<{ pandit: Pandit; status: AvailabilityStatus }[]>([]);
    const [selectedPandit, setSelectedPandit] = useState<Pandit | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [isPanditLoading, setIsPanditLoading] = useState(false);

    const [specialtyFilter, setSpecialtyFilter] = useState<string>('');
    const [availableSpecialties, setAvailableSpecialties] = useState<string[]>([]);

    const { addToast } = useToast();
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);

    useEffect(() => {
        api.getPandits(Language.EN).then(setAllPandits);
    }, []);

    const totalCost = useMemo(() => pooja.cost + (selectedPandit?.cost || 0), [pooja, selectedPandit]);

    // Determine which steps are actually active for this booking (skip irrelevant ones)
    const activeSteps = useMemo<Step[]>(() => {
        if (serviceType === 'Online') return ['serviceType', 'date', 'time', 'pandit', 'confirm'];
        if (temple) return ['date', 'time', 'pandit', 'confirm'];
        if (pooja.isOnline && pooja.serviceType === 'General') return ['serviceType', 'location', 'date', 'time', 'pandit', 'address', 'confirm'];
        return ['location', 'date', 'time', 'pandit', 'address', 'confirm'];
    }, [serviceType, temple, pooja]);

    const currentStepIndex = activeSteps.indexOf(step);

    const findAvailablePandits = useCallback(async () => {
        if (!selectedDate || !selectedTime || !serviceType || (serviceType === 'Offline' && !city && !temple)) return;

        setIsPanditLoading(true);
        setSpecialtyFilter('');

        try {
            const allBookings = await api.getBookings(currentUser?.token || '');

            const poojaDuration = parseDurationToMinutes(pooja.duration);
            const [startHour, startMinute] = selectedTime.split(' - ')[0].split(':').map(Number);
            const requestedDateTime = new Date(selectedDate);
            requestedDateTime.setHours(startHour, startMinute, 0, 0);

            const panditsToShow = allPandits.filter(p => {
                const serviceMatch = p.services.includes(serviceType);
                const specialtyMatch = p.specialties.includes(pooja.name);
                const locationMatch = serviceType === 'Online' || (temple ? true : p.location.toLowerCase().includes(city.toLowerCase()));
                return serviceMatch && specialtyMatch && locationMatch;
            });

            const specialties = [...new Set(panditsToShow.flatMap(p => p.specialties))];
            setAvailableSpecialties(specialties);

            const availabilityResults = panditsToShow.map(p => ({
                pandit: p,
                status: isPanditAvailable(p, poojaDuration, requestedDateTime, allBookings)
            }));

            availabilityResults.sort((a, b) => {
                if (a.status.available && !b.status.available) return -1;
                if (!a.status.available && b.status.available) return 1;
                return a.pandit.name.localeCompare(b.pandit.name);
            });

            setPanditAvailability(availabilityResults);
        } catch (err) {
            addToast("Could not check pandit availability.", "error");
        } finally {
            setIsPanditLoading(false);
        }
    }, [selectedDate, selectedTime, serviceType, city, temple, allPandits, pooja.duration, pooja.name, addToast, currentUser?.token]);

    const filteredPandits = useMemo(() => {
        if (!specialtyFilter) return panditAvailability;
        return panditAvailability.filter(({ pandit }) => pandit.specialties.includes(specialtyFilter));
    }, [panditAvailability, specialtyFilter]);

    const handleServiceTypeSelect = (type: 'Online' | 'Offline') => {
        setServiceType(type);
        setStep(type === 'Online' ? 'date' : 'location');
    };

    const handleLocationSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (city.trim()) setStep('date');
        else addToast("Please enter your city.", "info");
    };

    const handleDateSelect = (day: number) => {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        setSelectedDate(date);
        setStep('time');
    };

    const handleTimeSelect = (time: string) => {
        setSelectedTime(time);
        setStep('pandit');
    };

    useEffect(() => {
        if (step === 'pandit') {
            findAvailablePandits();
        }
    }, [step, findAvailablePandits]);

    const handlePanditSelect = (pandit: Pandit) => {
        setSelectedPandit(pandit);
        setStep(serviceType === 'Offline' && !temple ? 'address' : 'confirm');
    };

    const handleAddressSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (address.trim()) setStep('confirm');
        else addToast("Please enter your full address.", "info");
    };

    const handleSubmit = async () => {
        if (!selectedDate || !selectedTime || !selectedPandit || !serviceType) {
            addToast("Please complete all steps.", 'error');
            return;
        }
        if (serviceType === 'Offline' && !temple && !address) {
            addToast("Please provide an address for the service.", 'error');
            return;
        }

        setIsLoading(true);
        try {
            const allBookings = await api.getBookings(currentUser?.token || '');
            const poojaDuration = parseDurationToMinutes(pooja.duration);
            const [startHour, startMinute] = selectedTime.split(' - ')[0].split(':').map(Number);
            const requestedDateTime = new Date(selectedDate);
            requestedDateTime.setHours(startHour, startMinute, 0, 0);

            const finalCheck = isPanditAvailable(selectedPandit, poojaDuration, requestedDateTime, allBookings);

            if (!finalCheck.available) {
                addToast(`Sorry, Pandit ${selectedPandit.name} is no longer available for this slot. Please select another.`, 'error');
                setStep('pandit');
                setIsLoading(false);
                return;
            }

            await onConfirm({
                pooja,
                temple: temple || undefined,
                date: selectedDate,
                timeSlot: selectedTime,
                pandit: selectedPandit,
                serviceType,
                address: temple ? undefined : address,
            });
        } finally {
            setIsLoading(false);
        }
    };

    const calendar = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return {
            month: currentDate.toLocaleString('default', { month: 'long', year: 'numeric' }),
            days: [
                ...Array.from({ length: firstDay }, (_, i) => <div key={`blank-${i}`}></div>),
                ...Array.from({ length: daysInMonth }, (_, i) => {
                    const day = i + 1;
                    const date = new Date(year, month, day);
                    const isPast = date < today;
                    const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
                    return (
                        <button key={day} onClick={() => handleDateSelect(day)} disabled={isPast} className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 text-sm font-medium ${isPast ? 'text-stone-300 cursor-not-allowed' : isSelected ? 'bg-primary text-white shadow-md shadow-primary/30 scale-110' : 'text-stone-700 hover:bg-primary/10 hover:text-primary'} ${date.toDateString() === today.toDateString() && !isSelected ? 'ring-2 ring-primary/40 font-bold' : ''}`}>
                            {day}
                        </button>
                    );
                })
            ]
        };
    }, [currentDate, selectedDate]);

    const stepVariants = {
        initial: { opacity: 0, x: 24 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -24 },
    };

    const renderStep = () => {
        switch (step) {
            case 'serviceType': return (
                <div className="space-y-4">
                    <p className="text-sm text-stone-500 text-center">Choose how you'd like to perform this Pooja</p>
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => handleServiceTypeSelect('Offline')} className="group p-5 border-2 border-stone-200 rounded-2xl hover:border-primary hover:bg-primary/5 flex flex-col items-center gap-3 transition-all duration-300">
                            <div className="w-12 h-12 rounded-2xl bg-orange-50 group-hover:bg-primary/10 flex items-center justify-center transition-colors">
                                <Icon name="users" className="w-6 h-6 text-primary" />
                            </div>
                            <span className="font-semibold text-stone-700 group-hover:text-primary text-sm transition-colors">{temple ? `At ${temple.name}` : `At My Location`}</span>
                        </button>
                        <button onClick={() => handleServiceTypeSelect('Online')} className="group p-5 border-2 border-stone-200 rounded-2xl hover:border-primary hover:bg-primary/5 flex flex-col items-center gap-3 transition-all duration-300">
                            <div className="w-12 h-12 rounded-2xl bg-orange-50 group-hover:bg-primary/10 flex items-center justify-center transition-colors">
                                <Icon name="camera" className="w-6 h-6 text-primary" />
                            </div>
                            <span className="font-semibold text-stone-700 group-hover:text-primary text-sm transition-colors">Online (Video Call)</span>
                        </button>
                    </div>
                </div>
            );
            case 'location': return (
                <form onSubmit={handleLocationSubmit} className="space-y-4">
                    <p className="text-sm text-stone-500 text-center">Where will the Pooja be performed?</p>
                    <input id="city-input" type="text" value={city} onChange={e => setCity(e.target.value)}
                        placeholder="Enter your City (e.g. Bengaluru)"
                        className="w-full px-4 py-3 rounded-xl border-2 border-stone-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-stone-800 placeholder:text-stone-500 bg-stone-50" required />
                    <button type="submit" className="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold py-3 rounded-xl hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300">Continue →</button>
                </form>
            );
            case 'date': return (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="p-2 rounded-xl hover:bg-stone-100 text-stone-500 hover:text-primary transition-colors">←</button>
                        <h3 className="font-bold text-stone-800">{calendar.month}</h3>
                        <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="p-2 rounded-xl hover:bg-stone-100 text-stone-500 hover:text-primary transition-colors">→</button>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} className="text-[10px] font-bold text-stone-500 uppercase tracking-wider py-1">{d.slice(0,1)}</div>)}
                        {calendar.days}
                    </div>
                </div>
            );
            case 'time': return (
                <div className="space-y-4">
                    <p className="text-sm text-stone-500 text-center">Choose a time slot for <span className="font-semibold text-primary">{selectedDate?.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</span></p>
                    <div className="grid grid-cols-2 gap-2">
                        {DARSHAN_TIME_SLOTS.map(slot => (
                            <button key={slot} onClick={() => handleTimeSelect(slot)}
                                className={`p-3 rounded-xl text-sm font-medium border-2 transition-all duration-200 ${selectedTime === slot ? 'border-primary bg-primary text-white shadow-md' : 'border-stone-200 text-stone-700 hover:border-primary/50 hover:bg-primary/5'}`}>
                                {slot}
                            </button>
                        ))}
                    </div>
                </div>
            );
            case 'pandit': return (
                <div className="space-y-3">
                    {availableSpecialties.length > 1 && (
                        <select value={specialtyFilter} onChange={e => setSpecialtyFilter(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border-2 border-stone-200 focus:border-primary outline-none text-sm bg-stone-50 text-stone-700">
                            <option value="">All Specialties</option>
                            {availableSpecialties.map(spec => <option key={spec} value={spec}>{spec}</option>)}
                        </select>
                    )}
                    {isPanditLoading ? (
                        <div className="flex justify-center items-center h-40 gap-3 text-stone-500">
                            <Icon name="lotus" className="w-6 h-6 animate-spin text-primary" />
                            <span className="text-xs tracking-widest uppercase">Finding Pandits…</span>
                        </div>
                    ) : filteredPandits.length > 0 ? (
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                            {filteredPandits.map(({ pandit, status }) => (
                                <button key={pandit.id} onClick={() => status.available && handlePanditSelect(pandit)} disabled={!status.available}
                                    className={`w-full text-left p-4 border-2 rounded-xl transition-all duration-200 group ${status.available ? 'border-stone-200 hover:border-primary hover:bg-primary/5 cursor-pointer' : 'border-stone-100 bg-stone-50 cursor-not-allowed opacity-60'}`}>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className="font-semibold text-stone-800 text-sm group-hover:text-primary transition-colors">{pandit.name}</p>
                                            <p className="text-xs text-stone-500 mt-0.5">{pandit.specialties.join(', ')}</p>
                                            {!status.available && (
                                                <p className="text-[10px] text-red-500 mt-1 font-semibold uppercase tracking-wide">
                                                    {status.reason === 'BOOKING_CONFLICT' && 'Already booked at this time'}
                                                    {status.reason === 'OUTSIDE_HOURS' && 'Outside working hours'}
                                                    {status.reason === 'OFF_DAY' && 'Not working today'}
                                                </p>
                                            )}
                                        </div>
                                        <p className="font-bold text-primary text-sm">₹{pandit.cost}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 px-4 bg-amber-50 rounded-2xl border border-amber-100">
                            <Icon name="users" className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                            <p className="text-stone-600 text-sm">No pandits found for this slot.<br />Try a different time or specialty.</p>
                        </div>
                    )}
                </div>
            );
            case 'address': return (
                <form onSubmit={handleAddressSubmit} className="space-y-4">
                    <p className="text-sm text-stone-500 text-center">Your selected pandit will come to this address with all required Samagri.</p>
                    <textarea id="address-input" value={address} onChange={e => setAddress(e.target.value)}
                        placeholder="Full Address, Landmark, Pincode"
                        className="w-full px-4 py-3 h-28 rounded-xl border-2 border-stone-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-stone-800 placeholder:text-stone-500 bg-stone-50 resize-none" required />
                    <button type="submit" className="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold py-3 rounded-xl hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300">Confirm Address →</button>
                </form>
            );
            case 'confirm': return (
                <div className="space-y-4">
                    {/* Sacred mandala accent */}
                    <div className="text-center py-2">
                        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-amber-50 border border-amber-200">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_6px_#4ade80]"></span>
                            <span className="text-xs font-bold tracking-widest text-amber-700 uppercase">Shubh Muhurat Selected</span>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl overflow-hidden">
                        <div className="bg-gradient-to-r from-primary/10 to-secondary/10 px-5 py-3 border-b border-amber-200">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Booking Summary</p>
                        </div>
                        <div className="p-5 space-y-3">
                            {[
                                { label: 'Pooja', value: pooja.name },
                                { label: 'Location', value: serviceType === 'Online' ? '🌐 Online (Video Call)' : temple?.name || address },
                                { label: 'Pandit', value: selectedPandit?.name || '' },
                                { label: 'Date', value: selectedDate?.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) || '' },
                                { label: 'Time', value: selectedTime || '' },
                            ].map(({ label, value }) => (
                                <div key={label} className="flex items-start gap-3">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-stone-500 w-16 flex-shrink-0 pt-0.5">{label}</span>
                                    <span className="text-sm font-medium text-stone-800 flex-1">{value}</span>
                                </div>
                            ))}
                            <div className="pt-3 mt-2 border-t border-amber-200 flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Total Amount</span>
                                <span className="text-2xl font-serif font-bold text-primary">₹{totalCost.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <div ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="pooja-booking-title"
                className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl w-full max-w-lg relative border border-white/60 overflow-hidden"
                style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.15), inset 0 1px 1px rgba(255,255,255,0.9)' }}
                onClick={(e) => e.stopPropagation()}>

                {/* Top gradient accent */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-primary opacity-80" />

                {/* Header */}
                <div className="pt-8 pb-4 px-8 text-center border-b border-stone-100">
                    <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 p-2 text-stone-500 hover:text-primary hover:bg-primary/10 rounded-full transition-all z-10">
                        <Icon name="x" className="w-5 h-5" />
                    </button>
                    <div className="w-14 h-14 mx-auto mb-3 bg-gradient-to-br from-primary/15 to-secondary/15 rounded-2xl flex items-center justify-center shadow-inner">
                        <Icon name="cosmic-logo" className="h-8 w-8 text-primary animate-slow-spin" />
                    </div>
                    <h2 id="pooja-booking-title" className="text-2xl font-serif font-bold text-stone-900">{t.poojaBookingTitle}</h2>
                    <p className="text-stone-500 text-sm mt-1">{pooja.name}</p>
                </div>

                {/* Step Progress Bar */}
                {activeSteps.length > 1 && (
                    <div className="px-8 py-4 border-b border-stone-100 bg-stone-50/50">
                        <div className="flex items-center justify-between relative">
                            {/* Track line */}
                            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-stone-200 mx-4" />
                            <div
                                className="absolute left-4 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-primary to-secondary transition-all duration-500"
                                style={{ width: currentStepIndex > 0 ? `calc(${(currentStepIndex / (activeSteps.length - 1)) * 100}% - 2rem)` : '0%' }}
                            />
                            {activeSteps.map((s, i) => (
                                <div key={s} className="relative flex flex-col items-center z-10">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all duration-300 ${
                                        i < currentStepIndex ? 'bg-primary border-primary text-white' :
                                        i === currentStepIndex ? 'bg-white border-primary text-primary shadow-md shadow-primary/20 scale-125' :
                                        'bg-white border-stone-200 text-stone-300'
                                    }`}>
                                        {i < currentStepIndex ? '✓' : i + 1}
                                    </div>
                                    <span className={`absolute -bottom-5 text-[8px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${i === currentStepIndex ? 'text-primary' : 'text-stone-300'}`}>
                                        {STEP_LABELS[s]}
                                    </span>
                                </div>
                            ))}
                        </div>
                        {/* Extra space for label */}
                        <div className="h-5" />
                    </div>
                )}

                {/* Step Content with Animation */}
                <div className="p-8 overflow-y-auto max-h-[55vh]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            variants={stepVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={{ duration: 0.22, ease: 'easeOut' }}
                        >
                            {renderStep()}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Confirm Button */}
                {step === 'confirm' && (
                    <div className="px-8 pb-8">
                        <button
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-primary to-orange-600 text-white font-bold py-4 rounded-2xl hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-3 relative overflow-hidden group"
                        >
                            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer-sweep_2s_infinite] pointer-events-none" />
                            {isLoading ? (
                                <>
                                    <Icon name="lotus" className="w-5 h-5 animate-spin" />
                                    <span>Consulting the Stars…</span>
                                </>
                            ) : (
                                <>
                                    <Icon name="bell" className="w-5 h-5" />
                                    <span>{t.confirmBooking} (₹{totalCost.toLocaleString()})</span>
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};


