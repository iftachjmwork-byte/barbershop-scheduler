"use client";

import { useState, useEffect } from 'react';
import { format, addDays, startOfToday, isSameDay } from 'date-fns';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ChevronRight, ChevronLeft, Check, Calendar as CalendarIcon, Clock, Loader2, Scissors } from 'lucide-react';
import type { Service } from '@prisma/client';
import { useRouter } from 'next/navigation';

function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge(clsx(inputs));
}

export default function BookingWizard({ services }: { services: Service[] }) {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [selectedService, setSelectedService] = useState<Service | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    // Form State
    const [customerName, setCustomerName] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');

    // Async State
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [availableSlots, setAvailableSlots] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch slots when Service + Date are selected
    useEffect(() => {
        if (step === 2 && selectedService && selectedDate) {
            const fetchSlots = async () => {
                setLoadingSlots(true);
                setAvailableSlots([]);
                try {
                    const dateStr = format(selectedDate, 'yyyy-MM-dd');
                    const res = await fetch(`/api/availability?date=${dateStr}&serviceId=${selectedService.id}`);
                    const data = await res.json();
                    if (data.slots) {
                        setAvailableSlots(data.slots);
                    }
                } catch (e) {
                    console.error("Failed to fetch slots", e);
                } finally {
                    setLoadingSlots(false);
                }
            };
            fetchSlots();
        }
    }, [step, selectedService, selectedDate]);

    const goNext = () => setStep(s => s + 1);
    const goBack = () => setStep(s => s - 1);

    const handleBooking = async () => {
        if (!selectedService || !selectedDate || !selectedTime || !customerName || !customerEmail) return;

        setIsSubmitting(true);
        setError(null);

        try {
            // Construct ISO string for the selected slot
            // selectedDate is just the day (00:00:00 local usually, or whatever startOfToday gives)
            // selectedTime is "HH:mm"
            const [hours, minutes] = selectedTime.split(':').map(Number);
            const startDateTime = new Date(selectedDate);
            startDateTime.setHours(hours, minutes, 0, 0);

            const res = await fetch('/api/book', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    serviceId: selectedService.id,
                    startDateTime: startDateTime.toISOString(),
                    customerName,
                    customerEmail,
                    customerPhone
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Something went wrong');
            }

            // Success! Redirect or show success
            alert('Booking Confirmed! Check your email.');
            router.push('/');
            router.refresh();

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-zinc-950/50 backdrop-blur-xl border border-zinc-800/50 rounded-3xl overflow-hidden shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] max-w-4xl mx-auto min-h-[650px] flex flex-col transition-all">
            {/* Header */}
            <div className="p-8 border-b border-zinc-800/50 bg-zinc-950/80 flex justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-amber-500" />
                <div className="relative z-10">
                    <h2 className="text-2xl font-black tracking-tighter uppercase italic text-white flex items-center gap-2">
                        <Scissors className="w-5 h-5 text-amber-500" />
                        Secure Your Slot
                    </h2>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-bold mt-1">Experience Excellence — Step {step} of 3</p>
                </div>
                <div className="flex gap-1.5 relative z-10">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className={cn(
                                "h-1 rounded-full transition-all duration-500",
                                i === step ? "w-8 bg-amber-500" : i < step ? "w-4 bg-amber-800" : "w-4 bg-zinc-800"
                            )}
                        />
                    ))}
                </div>
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
                {step === 1 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-500">
                        <div className="mb-10 text-center">
                            <h3 className="text-3xl font-black tracking-tight text-white mb-2 uppercase italic">Choose Your Masterpiece</h3>
                            <p className="text-zinc-500 text-sm tracking-widest uppercase">Every service includes a consultation and hot towel finish.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {services.map((service) => (
                                <button
                                    key={service.id}
                                    onClick={() => setSelectedService(service)}
                                    className={cn(
                                        "p-6 rounded-3xl border-2 text-left transition-all flex justify-between items-center group relative overflow-hidden",
                                        selectedService?.id === service.id
                                            ? "border-amber-500 bg-amber-500/5 shadow-[0_0_20px_-10px_rgba(245,158,11,0.3)]"
                                            : "border-zinc-800 bg-zinc-900/30 hover:border-zinc-700 hover:bg-zinc-800/50"
                                    )}
                                >
                                    {selectedService?.id === service.id && (
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 blur-[40px] -mr-8 -mt-8" />
                                    )}
                                    <div className="space-y-2 relative z-10">
                                        <p className="font-bold text-xl text-white group-hover:text-amber-500 transition-colors uppercase italic tracking-tighter">{service.name}</p>
                                        <p className="text-xs text-zinc-500 flex items-center gap-2 font-semibold tracking-widest uppercase">
                                            <Clock className="w-3.5 h-3.5 text-amber-500" /> {service.durationMin} minutes
                                        </p>
                                    </div>
                                    <div className="text-right relative z-10">
                                        <p className={cn("font-black text-2xl tracking-tighter", selectedService?.id === service.id ? "text-amber-500" : "text-zinc-400")}>
                                            ${Number(service.price).toFixed(0)}
                                        </p>
                                        <div className={cn(
                                            "mt-2 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ml-auto",
                                            selectedService?.id === service.id ? "bg-amber-500 border-amber-500" : "border-zinc-800"
                                        )}>
                                            {selectedService?.id === service.id && <Check className="w-4 h-4 text-black" />}
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
                        <div className="text-center mb-6">
                            <h3 className="text-3xl font-black tracking-tight text-white mb-2 uppercase italic">Select Your Slot</h3>
                            <p className="text-zinc-500 text-sm tracking-widest uppercase">Timing is everything. Find the perfect moment.</p>
                        </div>

                        {/* Date Picker */}
                        <div className="space-y-4">
                            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 ml-1">Calendar</label>
                            <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
                                {Array.from({ length: 14 }).map((_, i) => {
                                    const date = addDays(startOfToday(), i);
                                    const isSelected = selectedDate && isSameDay(date, selectedDate);
                                    return (
                                        <button
                                            key={i}
                                            onClick={() => { setSelectedDate(date); setSelectedTime(null); }}
                                            className={cn(
                                                "flex flex-col items-center justify-center min-w-[5rem] h-24 rounded-2xl border-2 transition-all group relative overflow-hidden",
                                                isSelected
                                                    ? "bg-amber-500 border-amber-500 shadow-[0_0_20px_-5px_rgba(245,158,11,0.5)]"
                                                    : "bg-zinc-900/30 border-zinc-800/50 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800/50"
                                            )}
                                        >
                                            <span className={cn("text-[10px] uppercase tracking-tighter font-bold mb-1", isSelected ? "text-amber-950" : "text-zinc-500")}>
                                                {format(date, 'EEE')}
                                            </span>
                                            <span className={cn("text-2xl font-black tracking-tighter", isSelected ? "text-black" : "text-zinc-200")}>
                                                {format(date, 'd')}
                                            </span>
                                            {isSelected && (
                                                <div className="absolute bottom-1 w-1 h-1 bg-black rounded-full" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {selectedDate && (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150 space-y-4">
                                <div className="flex items-center justify-between border-b border-zinc-800/50 pb-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 ml-1">Availability</label>
                                    <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">{format(selectedDate, 'MMMM do')}</span>
                                </div>

                                {loadingSlots ? (
                                    <div className="flex flex-col items-center justify-center py-16 text-zinc-500 space-y-4">
                                        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
                                        <p className="text-xs uppercase tracking-widest font-bold animate-pulse">Syncing with Master Calendar...</p>
                                    </div>
                                ) : availableSlots.length === 0 ? (
                                    <div className="text-center py-12 px-6 text-zinc-500 bg-zinc-900/20 rounded-3xl border-2 border-zinc-800/50 border-dashed">
                                        <CalendarIcon className="w-8 h-8 mx-auto mb-4 opacity-20" />
                                        <p className="text-sm font-medium">All slots taken for this masterpiece.</p>
                                        <p className="text-[10px] uppercase tracking-widest mt-2">Try another date</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                                        {availableSlots.map(time => (
                                            <button
                                                key={time}
                                                onClick={() => setSelectedTime(time)}
                                                className={cn(
                                                    "h-12 flex items-center justify-center rounded-xl text-sm font-bold border-2 transition-all relative overflow-hidden",
                                                    selectedTime === time
                                                        ? "bg-white text-black border-white shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)]"
                                                        : "bg-zinc-900/50 text-zinc-400 border-zinc-800/50 hover:border-amber-500/50 hover:text-white"
                                                )}
                                            >
                                                {time}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-6">
                        <h3 className="text-2xl font-semibold">Confirm Details</h3>
                        <div className="bg-zinc-800/50 p-6 rounded-xl space-y-4 border border-zinc-800">
                            <div className="flex justify-between items-center border-b border-zinc-700 pb-4">
                                <span className="text-zinc-400">Service</span>
                                <span className="font-semibold text-lg">{selectedService?.name}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-zinc-700 pb-4">
                                <span className="text-zinc-400">Date</span>
                                <span className="font-semibold text-lg">{selectedDate ? format(selectedDate, 'PPP') : '-'}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-zinc-700 pb-4">
                                <span className="text-zinc-400">Time</span>
                                <span className="font-semibold text-lg">{selectedTime}</span>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <span className="text-zinc-400">Total Price</span>
                                <span className="font-bold text-2xl text-amber-500">${Number(selectedService?.price)}</span>
                            </div>
                        </div>

                        <div className="grid gap-6 max-w-md mx-auto">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 ml-1">Full Identity</label>
                                <input
                                    type="text"
                                    placeholder="e.g. James Dean"
                                    value={customerName}
                                    onChange={e => setCustomerName(e.target.value)}
                                    className="w-full bg-zinc-900/50 border-2 border-zinc-800/50 rounded-2xl px-6 py-4 focus:outline-none focus:border-amber-500 transition-all text-white placeholder:text-zinc-600 font-medium"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 ml-1">Digital Coordinates</label>
                                <input
                                    type="email"
                                    placeholder="e.g. james@dean.com"
                                    value={customerEmail}
                                    onChange={e => setCustomerEmail(e.target.value)}
                                    className="w-full bg-zinc-900/50 border-2 border-zinc-800/50 rounded-2xl px-6 py-4 focus:outline-none focus:border-amber-500 transition-all text-white placeholder:text-zinc-600 font-medium"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 ml-1">Signal Channel (Optional)</label>
                                <input
                                    type="tel"
                                    placeholder="e.g. +1 (555) 000-0000"
                                    value={customerPhone}
                                    onChange={e => setCustomerPhone(e.target.value)}
                                    className="w-full bg-zinc-900/50 border-2 border-zinc-800/50 rounded-2xl px-6 py-4 focus:outline-none focus:border-amber-500 transition-all text-white placeholder:text-zinc-600 font-medium"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-lg text-sm text-center">
                                {error}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="p-6 border-t border-zinc-800 bg-zinc-950 flex justify-between">
                <button
                    onClick={goBack}
                    disabled={step === 1 || isSubmitting}
                    className="px-6 py-2 rounded-full text-zinc-400 hover:text-white disabled:opacity-0 transition-colors font-medium flex items-center gap-2"
                >
                    <ChevronLeft className="w-4 h-4" /> Back
                </button>

                {step < 3 ? (
                    <button
                        onClick={goNext}
                        disabled={(step === 1 && !selectedService) || (step === 2 && (!selectedDate || !selectedTime))}
                        className="px-6 py-2 rounded-full bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium flex items-center gap-2 transition-all"
                    >
                        Next Step <ChevronRight className="w-4 h-4" />
                    </button>
                ) : (
                    <button
                        onClick={handleBooking}
                        disabled={isSubmitting || !customerName || !customerEmail}
                        className="px-8 py-2 rounded-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold flex items-center gap-2 shadow-lg shadow-amber-900/20 transition-all hover:scale-105"
                    >
                        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        Confirm Booking
                    </button>
                )}

            </div>
        </div>
    );
}
