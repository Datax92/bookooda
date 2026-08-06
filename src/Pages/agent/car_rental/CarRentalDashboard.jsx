// NOTE FOR DEVELOPERS: Always import icons/components before using them in JSX.
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../../context/AuthContext';
import {
    Car, Fuel, Trash2, Search, SlidersHorizontal, Plus, AlertCircle, Wrench, ShieldAlert,
    Send, DollarSign, Users, Star, ArrowRight, Eye, CalendarCheck, Clock, FileText, Wallet,
    LayoutDashboard, ChevronRight, ChevronLeft, Inbox, Check, Info, ShieldCheck, Mail,
    Building, Phone, Globe, MessageSquare, Trash, Lock, Settings, BarChart3, AlertTriangle,
    TrendingUp, TrendingDown, Award, Calendar, CheckSquare, PlusCircle, X, Shield, Paperclip, Sparkles, MapPin,
    UserCircle, UploadCloud, Camera, CheckCheck, Video, MessageCircle, ThumbsUp, Flag, Download, Activity,
    ClipboardList, FileSpreadsheet
} from 'lucide-react';
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area, Legend
} from 'recharts';

const formatCurrency = (n) => n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : `${(n / 1000).toFixed(0)}K`;

const CarRentalDashboard = ({ defaultTab = 'overview' }) => {
    const { user, submitVerification } = useAuth();
    const [activeTab, setActiveTab] = useState(defaultTab);
    const [isLoading, setIsLoading] = useState(false);

    // Scoped LocalStorage Keys
    const fleetKey = user?.email ? `bookooda_fleet_${user.email}` : 'bookooda_fleet_guest';
    const reqKey = user?.email ? `bookooda_requests_${user.email}` : 'bookooda_requests_guest';
    const chatKey = user?.email ? `bookooda_chats_${user.email}` : 'bookooda_chats_guest';
    const bizKey = user?.email ? `bookooda_biz_verified_${user.email}` : 'bookooda_biz_verified_guest';

    // State Variables
    const [cars, setCars] = useState([]);
    const [requests, setRequests] = useState([]);
    const [chats, setChats] = useState([]);
    const [activeChatId, setActiveChatId] = useState(null);
    const [chatInput, setChatInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [toasts, setToasts] = useState([]);

    // Verification Status (unverified, pending, rejected, approved)
    const [verificationStatus, setVerificationStatus] = useState('unverified');

    // Multi-Step Add Car Form State
    const [addCarStep, setAddCarStep] = useState(1);
    const [newCar, setNewCar] = useState({
        brand: '',
        model: '',
        year: '',
        category: 'Sedan',
        registrationNumber: '',
        pricePerDay: '',
        city: 'Islamabad',
        transmission: 'Automatic',
        fuelType: 'Petrol',
        seats: '5',
        mileage: '',
        condition: 'Excellent',
        insuranceProvider: '',
        insurancePolicy: '',
        features: [],
        images: []
    });
    const [addCarErrors, setAddCarErrors] = useState({});

    // 6-Step Verification Wizard State
    const [verifyStep, setVerifyStep] = useState(1);
    const [verifyData, setVerifyData] = useState({
        companyName: '',
        businessType: 'Registered company',
        registrationNumber: '',
        ntnNumber: '',
        address: '',
        city: 'Islamabad',
        province: 'Punjab',
        website: '',

        ownerName: '',
        ownerCnic: '',
        ownerEmail: '',
        ownerPhone: '',
        ownerAlternate: '',

        managerName: '',
        contactPerson: '',
        contactPhone: '',
        contactWhatsapp: '',
        ptclNumber: '',
        officeNumber: '',
        officialEmail: '',
        googleProfile: '',
        facebookLink: '',
        instagramLink: '',
        linkedinLink: '',

        accountPersonName: '',
        accountPersonEmail: '',
        accountPersonPhone: '',
        accountPersonOffice: '',
    });
    const [verifyErrors, setVerifyErrors] = useState({});
    const [uploadedDocs, setUploadedDocs] = useState({});
    const [uploadedImages, setUploadedImages] = useState({});

    // Settings forms state
    const [settingsData, setSettingsData] = useState({
        bankName: 'Habib Bank Limited',
        accountTitle: 'FastWheels Car Rental PVT',
        iban: 'PK89 HABB 0012 3456 7890 12',
        branchCode: '0912',
        payoutFrequency: 'Weekly',
        oldPassword: '',
        newPassword: '',
        confirmNewPassword: '',
        notificationsEmail: true,
        notificationsWhatsapp: true,
        notificationsBookings: true
    });

    // Maintenance logs state
    const [maintenanceLogs, setMaintenanceLogs] = useState([]);
    const [selectedCarForMaint, setSelectedCarForMaint] = useState('');
    const [maintenanceForm, setMaintenanceForm] = useState({
        startDate: '',
        expectedCompletionDate: '',
        notes: '',
        file: null
    });
    const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
    const [maintenanceCarId, setMaintenanceCarId] = useState(null);

    // Status Change Date Modal State
    const [showStatusDateModal, setShowStatusDateModal] = useState(false);
    const [statusModalCarId, setStatusModalCarId] = useState(null);
    const [statusModalTargetStatus, setStatusModalTargetStatus] = useState('');
    const [statusModalReturnDate, setStatusModalReturnDate] = useState('');
    const [unavailableFilterDate, setUnavailableFilterDate] = useState('');
    const [carStatsSearch, setCarStatsSearch] = useState('');
    const [carStatsFromDate, setCarStatsFromDate] = useState('');
    const [carStatsToDate, setCarStatsToDate] = useState('');

    // Company Unique ID State (numeric 8-digits generated once)
    const [companyId] = useState(() => {
        const key = user?.email ? `bookooda_company_id_${user.email}` : 'bookooda_company_id_guest';
        const stored = localStorage.getItem(key);
        if (stored) return stored;
        const generated = String(Math.floor(10000000 + Math.random() * 90000000));
        localStorage.setItem(key, generated);
        return generated;
    });

    // Edit Car Modal States
    const [showEditCarModal, setShowEditCarModal] = useState(false);
    const [editCarId, setEditCarId] = useState(null);
    const [editCarPrice, setEditCarPrice] = useState('');
    const [editCarStatus, setEditCarStatus] = useState('');
    const [editCarCity, setEditCarCity] = useState('');
    const [editCarStartDate, setEditCarStartDate] = useState('');
    const [editCarReturnDate, setEditCarReturnDate] = useState('');

    // Payment Payout Receipt States
    const [selectedPayout, setSelectedPayout] = useState(null);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [selectedCarStats, setSelectedCarStats] = useState(null);

    // Chat Extra Features States
    const [chatSearchQuery, setChatSearchQuery] = useState('');
    const [msgSearchQuery, setMsgSearchQuery] = useState('');
    const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
    const [chatUploadProgress, setChatUploadProgress] = useState(0);
    const [chatUploadingFile, setChatUploadingFile] = useState('');

    // Reviews State
    const [reviews, setReviews] = useState([
        {
            id: 'REV-001',
            customerName: 'Muhammad Ahmed',
            avatarText: 'MA',
            rating: 5,
            date: '2026-05-20',
            bookingId: 'REQ-101',
            carName: 'Toyota Corolla Altis',
            review: 'Excellent service! The car was spotlessly clean and delivered right on time at the airport. The partner was very professional and responsive throughout the trip. Highly recommend!',
            reply: '',
            liked: false,
            reported: false
        },
        {
            id: 'REV-002',
            customerName: 'Ayesha Bibi',
            avatarText: 'AB',
            rating: 4,
            date: '2026-05-18',
            bookingId: 'REQ-102',
            carName: 'Kia Sportage',
            review: 'Very good experience overall. Car was in great condition and fuel was full. Minor delay in delivery but the partner communicated well. Would book again.',
            reply: 'Thank you for your kind feedback, Ayesha! We apologize for the slight delay and we are working to improve our delivery timings. Looking forward to serving you again! 🙏',
            liked: false,
            reported: false
        },
        {
            id: 'REV-003',
            customerName: 'Zainab Fatima',
            avatarText: 'ZF',
            rating: 3,
            date: '2026-05-15',
            bookingId: 'REQ-103',
            carName: 'Honda Civic',
            review: 'Decent experience. Car was clean but the AC was not working properly for the first hour. Eventually fixed itself. Overall okay but could be better.',
            reply: '',
            liked: false,
            reported: false
        },
        {
            id: 'REV-004',
            customerName: 'Ali Hassan',
            avatarText: 'AH',
            rating: 5,
            date: '2026-05-10',
            bookingId: 'REQ-104',
            carName: 'Toyota Corolla Altis',
            review: 'Absolutely fantastic! Best car rental experience I have had in Pakistan. Car was brand new feeling, super clean, and the partner was extremely helpful. Will definitely use again.',
            reply: '',
            liked: false,
            reported: false
        },
        {
            id: 'REV-005',
            customerName: 'Sara Khan',
            avatarText: 'SK',
            rating: 2,
            date: '2026-05-05',
            bookingId: 'REQ-105',
            carName: 'Suzuki Cultus',
            review: 'Below average. The car had a scratch that was not mentioned in the listing and it took a long time to get assistance when I needed help. Needs improvement.',
            reply: '',
            liked: false,
            reported: false
        }
    ]);
    const [reviewReplyInputs, setReviewReplyInputs] = useState({});
    const [reviewFilter, setReviewFilter] = useState('all');
    const [expandedReview, setExpandedReview] = useState(null);

    // Bookings Tab Filter States
    const [bookingSearch, setBookingSearch] = useState('');
    const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
    const [bookingPage, setBookingPage] = useState(1);
    const BOOKINGS_PER_PAGE = 10;

    // Activity Log State
    const [activityLog, setActivityLog] = useState([
        { id: 'ACT-1', action: 'Booking Approved', detail: 'Booking REQ-102 for Ayesha Bibi approved', time: '2 hours ago', icon: 'check', color: 'emerald' },
        { id: 'ACT-2', action: 'New Booking Request', detail: 'Muhammad Ahmed requested Toyota Corolla Altis', time: '4 hours ago', icon: 'calendar', color: 'blue' },
        { id: 'ACT-3', action: 'Vehicle Added', detail: 'Kia Sportage AWD added to fleet', time: '1 day ago', icon: 'car', color: 'indigo' },
        { id: 'ACT-4', action: 'Review Received', detail: 'Ali Hassan rated 5 stars for Toyota Corolla', time: '2 days ago', icon: 'star', color: 'amber' },
        { id: 'ACT-5', action: 'Payout Processed', detail: 'PKR 51,000 disbursed to HBL account', time: '3 days ago', icon: 'wallet', color: 'emerald' },
        { id: 'ACT-6', action: 'Booking Completed', detail: 'REQ-103 completed, Zainab Fatima returned Honda Civic', time: '5 days ago', icon: 'check', color: 'blue' },
    ]);

    const handleSubmitReply = (reviewId) => {
        const text = reviewReplyInputs[reviewId]?.trim();
        if (!text) return;
        setReviews(prev => prev.map(r =>
            r.id === reviewId ? { ...r, reply: text } : r
        ));
        setReviewReplyInputs(prev => ({ ...prev, [reviewId]: '' }));
        showToast('Reply posted successfully!');
    };

    const handleDeleteReply = (reviewId) => {
        setReviews(prev => prev.map(r =>
            r.id === reviewId ? { ...r, reply: '' } : r
        ));
        showToast('Reply removed.', 'warning');
    };

    const handleLikeReview = (reviewId) => {
        setReviews(prev => prev.map(r =>
            r.id === reviewId ? { ...r, liked: !r.liked } : r
        ));
    };

    const handleFlagReview = (reviewId) => {
        setReviews(prev => prev.map(r =>
            r.id === reviewId ? { ...r, reported: !r.reported } : r
        ));
        showToast('Review flagged for moderation.', 'warning');
    };

    const handleDownloadPDF = (payout) => {
        const printWindow = window.open('', '_blank', 'width=600,height=800');
        printWindow.document.write(`
            <html>
            <head>
                <title>Receipt_${payout.id}</title>
                <style>
                    body { font-family: 'Courier New', Courier, monospace; padding: 30px; color: #1e293b; background-color: #ffffff; }
                    .receipt { border: 2px dashed #94a3b8; padding: 25px; max-width: 420px; margin: auto; border-radius: 8px; }
                    .header { text-align: center; margin-bottom: 25px; border-bottom: 2px dashed #e2e8f0; padding-bottom: 15px; }
                    .logo { font-size: 24px; font-weight: 900; color: #2563eb; }
                    .title { font-size: 11px; font-weight: bold; color: #64748b; margin-top: 6px; letter-spacing: 2px; }
                    .row { display: flex; justify-content: space-between; margin: 10px 0; font-size: 13px; font-weight: 600; }
                    .label { color: #64748b; }
                    .val { color: #0f172a; }
                    .divider { border-top: 1px dashed #cbd5e1; margin: 15px 0; }
                    .divider-double { border-top: 3px double #0f172a; margin: 15px 0; }
                    .total { font-size: 16px; font-weight: 955; color: #0f172a; }
                    .meta-box { background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 12px; text-align: center; margin-top: 15px; }
                    .footer { text-align: center; font-size: 11px; color: #64748b; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 15px; line-height: 1.5; }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <div class="header">
                        <div class="logo">Book<span style="color:#f97316;">ooda</span></div>
                        <div class="title">OFFICIAL PAYOUT RECEIPT</div>
                    </div>
                    <div class="row"><span class="label">Payout Ref ID:</span> <span class="val" style="font-family:monospace; font-weight:bold;">${payout.id}</span></div>
                    <div class="row"><span class="label">Date Paid:</span> <span class="val">${payout.date}</span></div>
                    <div class="row"><span class="label">Disbursed Channel:</span> <span class="val">${payout.channel}</span></div>
                    <div class="row"><span class="label">Booked By:</span> <span class="val">${payout.bookedBy}</span></div>
                    <div class="divider"></div>
                    <div class="row"><span class="label">Total Trip Cost:</span> <span class="val">PKR ${payout.tripCost.toLocaleString()}</span></div>
                    <div class="row"><span class="label">Bookooda Comm. (15%):</span> <span class="val" style="color:#ef4444;">- PKR ${payout.commission.toLocaleString()}</span></div>
                    <div class="row"><span class="label">Violations & Fines:</span> <span class="val" style="color:${payout.fines > 0 ? '#ef4444' : '#0f172a'}">${payout.fines > 0 ? `- PKR ${payout.fines.toLocaleString()}` : 'None'}</span></div>
                    <div class="divider-double"></div>
                    <div class="row total"><span class="label" style="color:#0f172a; font-weight:900;">Paid to Company:</span> <span class="val" style="font-weight:900;">PKR ${payout.amount.toLocaleString()}</span></div>
                    <div class="meta-box">
                        <span style="font-size:10px; color:#64748b; font-weight:bold; text-transform:uppercase">Beneficiary Company</span>
                        <div style="font-size:13px; font-weight:bold; color:#0f172a; margin-top:4px;">${payout.companyName}</div>
                    </div>
                    <div class="footer">
                        Thank you for partnering with Bookooda Car Rentals.<br/>
                        For verification details: support@bookooda.com
                    </div>
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(function() { window.close(); }, 500);
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };

    const handleDownloadBookingPDF = (booking, carObj) => {
        const commission = Math.round(booking.totalCost * 0.15);
        const netPaid = booking.totalCost - commission;
        const carLabel = carObj ? `${carObj.brand} ${carObj.model} (${carObj.year})` : 'N/A';
        const regNo = carObj?.registrationNumber || 'N/A';
        const printWindow = window.open('', '_blank', 'width=620,height=900');
        printWindow.document.write(`
            <html>
            <head>
                <title>Booking_${booking.id}</title>
                <style>
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    body { font-family: 'Courier New', Courier, monospace; padding: 30px; color: #1e293b; background: #ffffff; }
                    .receipt { border: 2px dashed #94a3b8; padding: 28px; max-width: 480px; margin: auto; border-radius: 10px; }
                    .header { text-align: center; margin-bottom: 20px; border-bottom: 2px dashed #e2e8f0; padding-bottom: 16px; }
                    .logo { font-size: 26px; font-weight: 900; color: #2563eb; }
                    .title { font-size: 10px; font-weight: bold; color: #64748b; margin-top: 5px; letter-spacing: 3px; text-transform: uppercase; }
                    .section-title { font-size: 9px; font-weight: bold; color: #94a3b8; text-transform: uppercase; letter-spacing: 2px; margin: 14px 0 6px; }
                    .row { display: flex; justify-content: space-between; margin: 7px 0; font-size: 12.5px; font-weight: 600; }
                    .label { color: #64748b; }
                    .val { color: #0f172a; text-align: right; max-width: 60%; }
                    .divider { border-top: 1px dashed #cbd5e1; margin: 12px 0; }
                    .divider-double { border-top: 3px double #0f172a; margin: 14px 0; }
                    .status-badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 10px; font-weight: bold; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
                    .total-row { font-size: 15px; font-weight: 900; color: #0f172a; }
                    .meta-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 10px; text-align: center; margin-top: 14px; }
                    .footer { text-align: center; font-size: 10px; color: #94a3b8; margin-top: 24px; border-top: 1px solid #e2e8f0; padding-top: 14px; line-height: 1.7; }
                    @media print { body { padding: 10px; } }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <div class="header">
                        <div class="logo">Book<span style="color:#f97316;">ooda</span></div>
                        <div class="title">Booking Confirmation & Summary</div>
                    </div>

                    <div class="section-title">Booking Reference</div>
                    <div class="row"><span class="label">Booking ID:</span> <span class="val" style="font-family:monospace; font-weight:bold;">${booking.id}</span></div>
                    <div class="row"><span class="label">Booking Date:</span> <span class="val">${new Date().toLocaleDateString('en-PK')}</span></div>
                    <div class="row"><span class="label">Status:</span> <span class="val"><span class="status-badge">${booking.status}</span></span></div>
                    <div class="row"><span class="label">Payment:</span> <span class="val">${booking.paymentStatus || 'Paid'}</span></div>

                    <div class="divider"></div>
                    <div class="section-title">Customer Information</div>
                    <div class="row"><span class="label">Full Name:</span> <span class="val">${booking.customerName}</span></div>
                    <div class="row"><span class="label">Phone:</span> <span class="val">${booking.phone}</span></div>
                    <div class="row"><span class="label">Email:</span> <span class="val">${booking.email || 'N/A'}</span></div>

                    <div class="divider"></div>
                    <div class="section-title">Vehicle Details</div>
                    <div class="row"><span class="label">Car Model:</span> <span class="val">${carLabel}</span></div>
                    <div class="row"><span class="label">Reg. Number:</span> <span class="val" style="font-family:monospace;">${regNo}</span></div>
                    <div class="row"><span class="label">Category:</span> <span class="val">${carObj?.category || 'Sedan'}</span></div>
                    <div class="row"><span class="label">Transmission:</span> <span class="val">${carObj?.transmission || 'Automatic'}</span></div>

                    <div class="divider"></div>
                    <div class="section-title">Trip Details</div>
                    <div class="row"><span class="label">Start Date:</span> <span class="val">${booking.startDate}</span></div>
                    <div class="row"><span class="label">End Date:</span> <span class="val">${booking.endDate}</span></div>
                    <div class="row"><span class="label">Duration:</span> <span class="val">${booking.durationDays} Days</span></div>
                    <div class="row"><span class="label">Pickup:</span> <span class="val">${booking.pickupLocation}</span></div>
                    <div class="row"><span class="label">Dropoff:</span> <span class="val">${booking.dropoffLocation}</span></div>

                    <div class="divider"></div>
                    <div class="section-title">Cost Breakdown</div>
                    <div class="row"><span class="label">Daily Rate:</span> <span class="val">PKR ${carObj ? (carObj.pricePerDay || 0).toLocaleString() : 'N/A'} /day</span></div>
                    <div class="row"><span class="label">Trip Duration:</span> <span class="val">${booking.durationDays} days</span></div>
                    <div class="row"><span class="label">Total Trip Cost:</span> <span class="val">PKR ${booking.totalCost.toLocaleString()}</span></div>
                    <div class="row"><span class="label">Bookooda Comm. (15%):</span> <span class="val" style="color:#ef4444;">- PKR ${commission.toLocaleString()}</span></div>
                    <div class="divider-double"></div>
                    <div class="row total-row"><span class="label" style="color:#0f172a;">Net to Partner:</span> <span class="val">PKR ${netPaid.toLocaleString()}</span></div>

                    <div class="meta-box">
                        <span style="font-size:9px; color:#64748b; font-weight:bold; text-transform:uppercase;">Confirmed & Processed by Bookooda</span>
                        <div style="font-size:12px; font-weight:bold; color:#0f172a; margin-top:4px;">Bookooda Car Rentals Platform</div>
                    </div>
                    <div class="footer">
                        This document is an official booking summary generated by Bookooda.<br/>
                        For disputes or support: support@bookooda.com | bookooda.com
                    </div>
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(function() { window.close(); }, 500);
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };

    // Sync tab parameter changes & browser title
    useEffect(() => {
        document.title = "Bookooda Car Rentals Partner";
        setIsLoading(true);
        const timer = setTimeout(() => {
            setActiveTab(defaultTab);
            setIsLoading(false);
        }, 350);
        return () => clearTimeout(timer);
    }, [defaultTab]);

    // Toast triggers helper
    const showToast = (message, type = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    };

    // Load initial seeds from LocalStorage
    useEffect(() => {
        // Load Fleet
        const storedFleet = localStorage.getItem(fleetKey);
        if (storedFleet) {
            setCars(JSON.parse(storedFleet));
        } else {
            const initialFleet = [
                {
                    id: 'CAR-1',
                    category: 'Sedan',
                    brand: 'Toyota',
                    model: 'Corolla Altis',
                    year: '2024',
                    registrationNumber: 'LHR-24-9081',
                    transmission: 'Automatic',
                    fuelType: 'Petrol',
                    seats: '5',
                    pricePerDay: 7500,
                    city: 'Islamabad',
                    status: 'Available',
                    image: 'https://images.unsplash.com/photo-1623860841261-0b5c13e5ad4c?auto=format&fit=crop&q=80&w=600'
                },
                {
                    id: 'CAR-2',
                    category: 'Sedan',
                    brand: 'Honda',
                    model: 'Civic Oriel',
                    year: '2023',
                    registrationNumber: 'ISB-23-4512',
                    transmission: 'Automatic',
                    fuelType: 'Petrol',
                    seats: '5',
                    pricePerDay: 9500,
                    city: 'Islamabad',
                    status: 'Available',
                    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=600'
                },
                {
                    id: 'CAR-3',
                    category: 'SUV',
                    brand: 'Kia',
                    model: 'Sportage AWD',
                    year: '2023',
                    registrationNumber: 'KHI-23-7721',
                    transmission: 'Automatic',
                    fuelType: 'Petrol',
                    seats: '5',
                    pricePerDay: 12000,
                    city: 'Lahore',
                    status: 'Rented',
                    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80&w=600'
                }
            ];
            localStorage.setItem(fleetKey, JSON.stringify(initialFleet));
            setCars(initialFleet);
        }

        // Load Bookings / Requests
        const storedRequests = localStorage.getItem(reqKey);
        if (storedRequests) {
            setRequests(JSON.parse(storedRequests));
        } else {
            const initialRequests = [
                {
                    id: 'REQ-101',
                    customerName: 'Muhammad Ahmed',
                    phone: '+92 300 1234567',
                    email: 'ahmed.khan@gmail.com',
                    vehicleId: 'CAR-1',
                    startDate: '2026-05-28',
                    endDate: '2026-05-31',
                    pickupLocation: 'Islamabad Airport',
                    dropoffLocation: 'G-11, Islamabad',
                    durationDays: 3,
                    totalCost: 22500,
                    status: 'Pending',
                    paymentStatus: 'Paid (Pre-auth)'
                },
                {
                    id: 'REQ-102',
                    customerName: 'Ayesha Bibi',
                    phone: '+92 321 7654321',
                    email: 'ayesha.b@yahoo.com',
                    vehicleId: 'CAR-3',
                    startDate: '2026-05-25',
                    endDate: '2026-05-30',
                    pickupLocation: 'Lahore Cantt',
                    dropoffLocation: 'DHA Phase 6, Lahore',
                    durationDays: 5,
                    totalCost: 60000,
                    status: 'Approved',
                    paymentStatus: 'Paid'
                },
                {
                    id: 'REQ-103',
                    customerName: 'Zainab Fatima',
                    phone: '+92 312 9988776',
                    email: 'zainab.f@outlook.com',
                    vehicleId: 'CAR-2',
                    startDate: '2026-05-10',
                    endDate: '2026-05-14',
                    pickupLocation: 'Islamabad Airport',
                    dropoffLocation: 'F-7, Islamabad',
                    durationDays: 4,
                    totalCost: 38000,
                    status: 'Completed',
                    paymentStatus: 'Paid'
                }
            ];
            localStorage.setItem(reqKey, JSON.stringify(initialRequests));
            setRequests(initialRequests);
        }

        // Load Verification status
        const storedBiz = localStorage.getItem(bizKey);
        if (storedBiz) {
            setVerificationStatus(storedBiz);
        } else if (user?.email === 'carrental@bookooda.com') {
            setVerificationStatus('approved');
            localStorage.setItem(bizKey, 'approved');
        } else {
            setVerificationStatus('unverified');
        }

        // Load Verification profile details
        const verifyDataKey = user?.email ? `bookooda_verify_data_${user.email}` : 'bookooda_verify_data_guest';
        const storedVerifyData = localStorage.getItem(verifyDataKey);
        if (storedVerifyData) {
            setVerifyData(JSON.parse(storedVerifyData));
        } else {
            const seedVerifyData = {
                companyName: user?.name ? `${user.name} Rent A Car` : 'FastWheels Car Rental PVT',
                businessType: 'Registered company',
                registrationNumber: 'SECP-992288',
                ntnNumber: '1234567-8',
                address: user?.city ? `Building 45B, Sector G-11, ${user.city}` : 'Building 45B, Sector G-11, Islamabad',
                city: user?.city || 'Islamabad',
                province: 'Punjab',
                website: 'https://fastwheels.com',

                ownerName: user?.name || 'Kamran Malik',
                ownerCnic: '37405-1234567-1',
                ownerEmail: user?.email || 'kamran.malik@fastwheels.com',
                ownerPhone: user?.phone || '+92 300 9876543',
                ownerAlternate: '+92 321 9876543',

                managerName: 'Ahmad Shah',
                contactPerson: user?.name || 'Kamran Malik',
                contactPhone: user?.phone || '+92 300 9876543',
                contactWhatsapp: user?.phone || '+92 300 9876543',
                ptclNumber: '051-1234567',
                officeNumber: '+92 51 1234567',
                officialEmail: user?.email || 'carrental@bookooda.com',
                googleProfile: 'https://g.co/kgs/xyz123',
                facebookLink: 'https://facebook.com/fastwheels',
                instagramLink: 'https://instagram.com/fastwheels',
                linkedinLink: 'https://linkedin.com/company/fastwheels',

                accountPersonName: 'Bilal Rasheed',
                accountPersonEmail: 'bilal.accounts@fastwheels.com',
                accountPersonPhone: '+92 333 9876543',
                accountPersonOffice: '051-9876543',
            };
            localStorage.setItem(verifyDataKey, JSON.stringify(seedVerifyData));
            setVerifyData(seedVerifyData);
        }

        // Load Chats
        const storedChats = localStorage.getItem(chatKey);
        if (storedChats) {
            setChats(JSON.parse(storedChats));
        } else {
            const initialChats = [
                {
                    id: 'CHAT-1',
                    customerName: 'Muhammad Ahmed',
                    avatarText: 'MA',
                    lastMessage: 'Sure, I will upload the license soon.',
                    time: '10:42 AM',
                    status: 'online',
                    lastOnline: 'Active now',
                    phone: '+92 300 1234567',
                    messages: [
                        { sender: 'customer', text: 'Hi, is the Corolla Altis available for pickup at Islamabad Airport?', time: '10:30 AM' },
                        { sender: 'vendor', text: 'Hello! Yes, the Altis is available and fully detailed. Please ensure you upload your driving license.', time: '10:35 AM', status: 'read' },
                        { sender: 'customer', text: 'Sure, I will upload the license soon.', time: '10:42 AM' }
                    ]
                },
                {
                    id: 'CHAT-2',
                    customerName: 'Ayesha Bibi',
                    avatarText: 'AB',
                    lastMessage: 'Car runs perfectly, thank you!',
                    time: 'Yesterday',
                    status: 'offline',
                    lastOnline: 'Active 2h ago',
                    phone: '+92 321 7654321',
                    messages: [
                        { sender: 'vendor', text: 'Hello Ayesha, how is your rental experience with the Kia Sportage so far?', time: 'Yesterday 3:00 PM', status: 'read' },
                        { sender: 'customer', text: 'Car runs perfectly, thank you!', time: 'Yesterday 3:15 PM' }
                    ]
                }
            ];
            localStorage.setItem(chatKey, JSON.stringify(initialChats));
            setChats(initialChats);
        }
    }, [user, fleetKey, reqKey, chatKey, bizKey]);

    // ── Simulated File Uploader with realistic progress ──
    const triggerFileSimulate = (field, fileName, isDoc = true) => {
        if (isDoc) {
            setUploadedDocs(prev => ({
                ...prev,
                [field]: { name: fileName, progress: 10, loading: true }
            }));
            let progress = 10;
            const timer = setInterval(() => {
                progress += 30;
                if (progress >= 100) {
                    clearInterval(timer);
                    setUploadedDocs(prev => ({
                        ...prev,
                        [field]: { name: fileName, progress: 100, loading: false }
                    }));
                    showToast(`${fileName} uploaded successfully!`);
                } else {
                    setUploadedDocs(prev => ({
                        ...prev,
                        [field]: { name: fileName, progress, loading: true }
                    }));
                }
            }, 180);
        } else {
            setUploadedImages(prev => ({
                ...prev,
                [field]: { name: fileName, progress: 10, loading: true }
            }));
            let progress = 10;
            const timer = setInterval(() => {
                progress += 30;
                if (progress >= 100) {
                    clearInterval(timer);
                    setUploadedImages(prev => ({
                        ...prev,
                        [field]: { name: fileName, progress: 100, loading: false }
                    }));
                    showToast(`${fileName} image saved!`);
                } else {
                    setUploadedImages(prev => ({
                        ...prev,
                        [field]: { name: fileName, progress, loading: true }
                    }));
                }
            }, 180);
        }
    };

    // Remove uploaded items
    const removeDoc = (field) => {
        setUploadedDocs(prev => {
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const removeImage = (field) => {
        setUploadedImages(prev => {
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    // ── Verification Wizard Submit ──
    const validateVerifyStep = (stepNum) => {
        // TEMPORARY TESTING BYPASS
        setVerifyErrors({});
        return true;
    };

    const handleVerifyNext = () => {
        if (validateVerifyStep(verifyStep)) {
            setVerifyStep(prev => prev + 1);
            setVerifyErrors({});
        }
    };

    const handleVerifyBack = () => {
        setVerifyStep(prev => prev - 1);
        setVerifyErrors({});
    };

    const submitVerifyWizard = () => {
        setIsLoading(true);
        setTimeout(() => {
            // TEMPORARY TESTING BYPASS
            const docsList = Object.keys(uploadedDocs).map(k => uploadedDocs[k]?.name || 'business_document.pdf');
            submitVerification(verifyData, docsList);
            setVerificationStatus('pending');
            localStorage.setItem(bizKey, 'pending');
            setIsLoading(false);
            showToast('Verification submitted successfully! Under review.', 'warning');
            setActiveTab('overview');
        }, 1200);
    };

    // ── Instant Admin Approval simulation for testing ──
    const simulateInstantApproval = () => {
        setVerificationStatus('approved');
        localStorage.setItem(bizKey, 'approved');
        showToast('Instant Admin Approval Simulated! You can now Add Cars.', 'success');
    };

    // ── Add Car Form Steps ──
    const validateAddCar = (stepNum) => {
        // TEMPORARY TESTING BYPASS
        setAddCarErrors({});
        return true;
    };

    const handleAddCarNext = () => {
        if (validateAddCar(addCarStep)) {
            setAddCarStep(prev => prev + 1);
            setAddCarErrors({});
        }
    };

    const handleAddCarBack = () => {
        setAddCarStep(prev => prev - 1);
        setAddCarErrors({});
    };

    const submitCarForm = () => {
        if (!validateAddCar(4)) return;

        setIsLoading(true);
        setTimeout(() => {
            const addedCar = {
                id: `CAR-${String(cars.length + 1).padStart(2, '0')}`,
                brand: newCar.brand || 'Toyota',
                model: newCar.model || 'Corolla',
                year: newCar.year || '2024',
                category: newCar.category || 'Sedan',
                registrationNumber: newCar.registrationNumber || 'LHR-26-9080',
                pricePerDay: Number(newCar.pricePerDay) || 7500,
                city: newCar.city || 'Islamabad',
                transmission: newCar.transmission || 'Automatic',
                fuelType: newCar.fuelType || 'Petrol',
                seats: newCar.seats || '5',
                mileage: newCar.mileage || '10,000 km',
                condition: newCar.condition || 'Excellent',
                status: 'Available',
                image: newCar.images[0] || 'https://images.unsplash.com/photo-1623860841261-0b5c13e5ad4c?auto=format&fit=crop&q=80&w=600'
            };

            const updatedFleet = [addedCar, ...cars];
            setCars(updatedFleet);
            localStorage.setItem(fleetKey, JSON.stringify(updatedFleet));

            // Reset Form
            setNewCar({
                brand: '',
                model: '',
                year: '',
                category: 'Sedan',
                registrationNumber: '',
                pricePerDay: '',
                city: 'Islamabad',
                transmission: 'Automatic',
                fuelType: 'Petrol',
                seats: '5',
                mileage: '',
                condition: 'Excellent',
                insuranceProvider: '',
                insurancePolicy: '',
                features: [],
                images: []
            });
            setAddCarStep(1);
            setAddCarErrors({});
            setIsLoading(false);
            showToast(`${addedCar.brand} ${addedCar.model} added to your fleet!`);
            setActiveTab('fleet');
        }, 1200);
    };

    // Add car features
    const toggleCarFeature = (feature) => {
        setNewCar(prev => {
            const current = prev.features;
            const next = current.includes(feature) ? current.filter(f => f !== feature) : [...current, feature];
            return { ...prev, features: next };
        });
    };

    // Add Car Images Simulation
    const handleSimulatedCarImage = (url) => {
        setNewCar(prev => ({
            ...prev,
            images: [...prev.images, url]
        }));
        showToast('Vehicle photo added to gallery.');
    };

    const removeCarImage = (idx) => {
        setNewCar(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== idx)
        }));
    };

    // ── Bookings actions ──
    const handleAcceptRequest = (reqId) => {
        const updated = requests.map(req => {
            if (req.id === reqId) {
                // Update car status to Rented
                updateCarStatus(req.vehicleId, 'Rented');
                showToast(`Booking ${reqId} approved successfully!`);
                return { ...req, status: 'Approved' };
            }
            return req;
        });
        setRequests(updated);
        localStorage.setItem(reqKey, JSON.stringify(updated));
    };

    const handleRejectRequest = (reqId) => {
        const updated = requests.map(req => {
            if (req.id === reqId) {
                // Restore car to Available
                updateCarStatus(req.vehicleId, 'Available');
                showToast(`Booking ${reqId} declined.`, 'warning');
                return { ...req, status: 'Rejected' };
            }
            return req;
        });
        setRequests(updated);
        localStorage.setItem(reqKey, JSON.stringify(updated));
    };

    const updateCarStatus = (carId, nextStatus, returnDate = null) => {
        const updatedFleet = cars.map(c =>
            c.id === carId
                ? { ...c, status: nextStatus, returnDate: nextStatus === 'Available' ? null : (returnDate || c.returnDate) }
                : c
        );
        setCars(updatedFleet);
        localStorage.setItem(fleetKey, JSON.stringify(updatedFleet));

        // Sync with maintenanceLogs if status is set to Maintenance from fleet changer
        if (nextStatus === 'Maintenance' && returnDate) {
            const carObj = cars.find(c => c.id === carId);
            const log = {
                id: `MNT-${Date.now()}`,
                carId: carId,
                carName: carObj ? `${carObj.brand} ${carObj.model}` : 'Unknown Vehicle',
                startDate: new Date().toISOString().split('T')[0],
                completionDate: returnDate,
                notes: 'Scheduled periodic diagnostics and engine checkout.',
                document: 'Receipt_Logged.jpg'
            };
            setMaintenanceLogs(prev => {
                if (prev.some(l => l.carId === carId)) {
                    return prev.map(l => l.carId === carId ? { ...l, completionDate: returnDate } : l);
                }
                return [log, ...prev];
            });
        }
    };

    // ── Maintenance setups ──
    const openMaintenanceSetup = (carId) => {
        setMaintenanceCarId(carId);
        setSelectedCarForMaint(carId);
        setMaintenanceForm({
            startDate: new Date().toISOString().split('T')[0],
            expectedCompletionDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
            notes: '',
            file: null
        });
        setShowMaintenanceModal(true);
    };

    const submitMaintenanceForm = (e) => {
        e.preventDefault();
        if (!maintenanceForm.startDate || !maintenanceForm.expectedCompletionDate) {
            showToast('Dates are compulsory', 'error');
            return;
        }

        const log = {
            id: `LOG-${Date.now()}`,
            carId: selectedCarForMaint || maintenanceCarId,
            carName: cars.find(c => c.id === (selectedCarForMaint || maintenanceCarId))?.brand + ' ' + cars.find(c => c.id === (selectedCarForMaint || maintenanceCarId))?.model,
            startDate: maintenanceForm.startDate,
            completionDate: maintenanceForm.expectedCompletionDate,
            notes: maintenanceForm.notes || 'Routine checkup & tuning.',
            document: maintenanceForm.file ? 'maint_invoice.pdf' : 'Receipt_Logged.jpg'
        };

        setMaintenanceLogs([log, ...maintenanceLogs]);
        updateCarStatus(selectedCarForMaint || maintenanceCarId, 'Maintenance');
        setShowMaintenanceModal(false);
        showToast('Vehicle logged under Maintenance schedules.');
        setActiveTab('maintenance');
    };

    // ── Interactive Chat Simulator ──
    const handleChatClick = (chatId) => {
        setActiveChatId(chatId);
        // Mark as read or focus
    };

    const sendChatMessage = (e) => {
        e.preventDefault();
        if (!chatInput.trim() || !activeChatId) return;

        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const userMsg = { sender: 'vendor', text: chatInput, time: timestamp, status: 'sent' };

        const updatedChats = chats.map(c => {
            if (c.id === activeChatId) {
                return {
                    ...c,
                    lastMessage: chatInput,
                    time: timestamp,
                    messages: [...c.messages, userMsg]
                };
            }
            return c;
        });

        setChats(updatedChats);
        localStorage.setItem(chatKey, JSON.stringify(updatedChats));
        setChatInput('');

        const msgIndex = updatedChats.find(c => c.id === activeChatId).messages.length;

        // 1. Simulate Delivered after 600ms
        setTimeout(() => {
            setChats(prevChats => prevChats.map(c => {
                if (c.id === activeChatId) {
                    const newMessages = [...c.messages];
                    if (newMessages[msgIndex]) {
                        newMessages[msgIndex] = { ...newMessages[msgIndex], status: 'delivered' };
                    }
                    return { ...c, messages: newMessages };
                }
                return c;
            }));
        }, 600);

        // 2. Simulate Typing, Read status, and Customer Reply after 1500ms
        setIsTyping(true);
        setTimeout(() => {
            setIsTyping(false);
            const customerReplies = [
                'Perfect! Thank you for the quick response.',
                'Got it. I will contact you when I land at the terminal.',
                'Great! Is the fuel tank full?',
                'Excellent operational service. Appreciate it!'
            ];
            const replyMsg = {
                sender: 'customer',
                text: customerReplies[Math.floor(Math.random() * customerReplies.length)],
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            setChats(prevChats => {
                const autoChats = prevChats.map(c => {
                    if (c.id === activeChatId) {
                        const newMessages = [...c.messages];
                        // Mark user message as read
                        if (newMessages[msgIndex]) {
                            newMessages[msgIndex] = { ...newMessages[msgIndex], status: 'read' };
                        }
                        return {
                            ...c,
                            lastMessage: replyMsg.text,
                            time: replyMsg.time,
                            messages: [...newMessages, replyMsg]
                        };
                    }
                    return c;
                });
                localStorage.setItem(chatKey, JSON.stringify(autoChats));
                return autoChats;
            });
        }, 1500);
    };

    const handleSendAttachment = (fileName) => {
        setShowAttachmentMenu(false);
        setChatUploadingFile(fileName);
        setChatUploadProgress(10);

        let progress = 10;
        const interval = setInterval(() => {
            progress += 30;
            if (progress >= 100) {
                clearInterval(interval);
                setChatUploadProgress(0);
                setChatUploadingFile('');

                const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const attachMsg = {
                    sender: 'vendor',
                    text: `Sent Attachment: ${fileName}`,
                    isFile: true,
                    fileName: fileName,
                    fileSize: '1.4 MB',
                    time: timestamp,
                    status: 'read'
                };

                const updatedChats = chats.map(c => {
                    if (c.id === activeChatId) {
                        return {
                            ...c,
                            lastMessage: `📄 File: ${fileName}`,
                            time: timestamp,
                            messages: [...c.messages, attachMsg]
                        };
                    }
                    return c;
                });

                setChats(updatedChats);
                localStorage.setItem(chatKey, JSON.stringify(updatedChats));
                showToast(`Document "${fileName}" sent to customer!`);
            } else {
                setChatUploadProgress(progress);
            }
        }, 150);
    };

    const handleNativeMobileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setShowAttachmentMenu(false);
        const fileName = file.name;
        const fileSize = file.size > 1024 * 1024 
            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
            : `${(file.size / 1024).toFixed(0)} KB`;

        setChatUploadingFile(fileName);
        setChatUploadProgress(10);

        let progress = 10;
        const interval = setInterval(() => {
            progress += 20;
            if (progress >= 100) {
                clearInterval(interval);
                setChatUploadProgress(0);
                setChatUploadingFile('');

                const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const attachMsg = {
                    sender: 'vendor',
                    text: `Sent Attachment: ${fileName}`,
                    isFile: true,
                    fileName: fileName,
                    fileSize: fileSize,
                    time: timestamp,
                    status: 'read'
                };

                const updatedChats = chats.map(c => {
                    if (c.id === activeChatId) {
                        return {
                            ...c,
                            lastMessage: `📄 File: ${fileName}`,
                            time: timestamp,
                            messages: [...c.messages, attachMsg]
                        };
                    }
                    return c;
                });

                setChats(updatedChats);
                localStorage.setItem(chatKey, JSON.stringify(updatedChats));
                showToast(`File "${fileName}" uploaded from device successfully!`);
                e.target.value = ''; // Reset input element
            } else {
                setChatUploadProgress(progress);
            }
        }, 120);
    };

    // ── Delete Car ──
    const handleDeleteCar = (carId) => {
        if (window.confirm('Are you sure you want to remove this vehicle from your active fleet?')) {
            const updated = cars.filter(c => c.id !== carId);
            setCars(updated);
            localStorage.setItem(fleetKey, JSON.stringify(updated));
            showToast('Vehicle deleted successfully.');
        }
    };

    // Save Car Edits in Edit modal
    const handleSaveCarEdits = () => {
        if (editCarPrice === '' || Number(editCarPrice) <= 0) {
            showToast('Please enter a valid price.', 'error');
            return;
        }
        const updatedFleet = cars.map(c => {
            if (c.id === editCarId) {
                const isLocked = editCarStatus === 'Rented' || editCarStatus === 'Maintenance';
                return {
                    ...c,
                    pricePerDay: Number(editCarPrice),
                    status: editCarStatus,
                    city: editCarCity,
                    startDate: isLocked ? editCarStartDate : null,
                    returnDate: isLocked ? editCarReturnDate : null
                };
            }
            return c;
        });
        setCars(updatedFleet);
        localStorage.setItem(fleetKey, JSON.stringify(updatedFleet));
        setShowEditCarModal(false);
        showToast('Vehicle configuration updated successfully!');
    };

    // Profile Page Save Handler
    const handleProfileSave = (e) => {
        e.preventDefault();
        const verifyDataKey = user?.email ? `bookooda_verify_data_${user.email}` : 'bookooda_verify_data_guest';
        localStorage.setItem(verifyDataKey, JSON.stringify(verifyData));
        showToast('Administrative profile updated successfully!');
    };

    // Settings Submit
    const handleSettingsSave = (e, section) => {
        e.preventDefault();
        showToast(`${section} updated and saved successfully!`);
    };

    // Total metrics calculations
    const totalFleet = cars.length;
    const availableFleet = cars.filter(c => c.status === 'Available').length;
    const rentedFleet = cars.filter(c => c.status === 'Rented').length;
    const maintFleet = cars.filter(c => c.status === 'Maintenance').length;
    const totalBookings = requests.length;
    const activeRentals = requests.filter(r => r.status === 'Approved').length;
    const totalRev = requests.filter(r => r.status === 'Approved' || r.status === 'Completed').reduce((sum, r) => sum + r.totalCost, 0);

    // Simulated Visual chart reports
    const monthlyData = [
        { month: 'Dec', revenue: Math.round(totalRev * 0.4), bookings: 2 },
        { month: 'Jan', revenue: Math.round(totalRev * 0.6), bookings: 3 },
        { month: 'Feb', revenue: Math.round(totalRev * 0.5), bookings: 2 },
        { month: 'Mar', revenue: Math.round(totalRev * 0.8), bookings: 4 },
        { month: 'Apr', revenue: Math.round(totalRev * 0.9), bookings: 5 },
        { month: 'May', revenue: totalRev, bookings: requests.length },
    ];

    const categoryBreakdown = {};
    cars.forEach(c => {
        categoryBreakdown[c.category] = (categoryBreakdown[c.category] || 0) + 1;
    });
    const pieColors = ['#4F46E5', '#10B981', '#F59E0B', '#3B82F6', '#EC4899'];
    const pieData = Object.entries(categoryBreakdown).map(([name, value], i) => ({
        name,
        value,
        color: pieColors[i % pieColors.length]
    }));

    // Dashboard date filter state
    const [dashDateRange, setDashDateRange] = useState('monthly');
    const [dashDateFrom, setDashDateFrom] = useState('');
    const [dashDateTo, setDashDateTo] = useState('');

    // Derived statement figures based on selected range
    const statementData = {
        weekly: {
            label: 'This Week',
            revenue: Math.round(totalRev * 0.23),
            commission: Math.round(totalRev * 0.23 * 0.15),
            net: Math.round(totalRev * 0.23 * 0.85),
            bookings: Math.max(1, Math.round(requests.length * 0.3)),
            growth: '+8.4%'
        },
        monthly: {
            label: 'This Month (May 2026)',
            revenue: totalRev,
            commission: Math.round(totalRev * 0.15),
            net: Math.round(totalRev * 0.85),
            bookings: requests.length,
            growth: '+12.4%'
        },
        yearly: {
            label: 'Year 2026',
            revenue: Math.round(totalRev * 4.2),
            commission: Math.round(totalRev * 4.2 * 0.15),
            net: Math.round(totalRev * 4.2 * 0.85),
            bookings: Math.round(requests.length * 4),
            growth: '+31.7%'
        },
        custom: {
            label: dashDateFrom && dashDateTo ? `${dashDateFrom} → ${dashDateTo}` : 'Custom Range',
            revenue: Math.round(totalRev * 0.5),
            commission: Math.round(totalRev * 0.5 * 0.15),
            net: Math.round(totalRev * 0.5 * 0.85),
            bookings: Math.max(1, Math.round(requests.length * 0.5)),
            growth: '+5.1%'
        }
    };

    const handleDownloadStatement = (range) => {
        const sd = statementData[range];
        const companyName = verifyData.companyName || settingsData.accountTitle || 'Your Company';
        const generatedOn = new Date().toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' });
        const printWindow = window.open('', '_blank', 'width=700,height=950');
        printWindow.document.write(`
            <html><head>
            <title>Statement_${range}_${Date.now()}</title>
            <style>
                * { box-sizing: border-box; margin:0; padding:0; }
                body { font-family: 'Courier New', Courier, monospace; padding: 36px; color: #1e293b; background:#fff; }
                .wrap { border: 2px dashed #94a3b8; border-radius: 12px; padding: 32px; max-width: 580px; margin: auto; }
                .header { text-align: center; border-bottom: 2px dashed #e2e8f0; padding-bottom: 18px; margin-bottom: 22px; }
                .logo { font-size: 28px; font-weight: 900; color: #2563eb; }
                .doc-title { font-size: 11px; font-weight: bold; color: #64748b; letter-spacing: 3px; text-transform: uppercase; margin-top: 6px; }
                .company { font-size: 13px; font-weight: bold; color: #0f172a; margin-top: 8px; }
                .period { display: inline-block; background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; border-radius: 20px; padding: 3px 14px; font-size: 10px; font-weight: bold; margin-top: 8px; }
                .section-title { font-size: 9px; font-weight: bold; color: #94a3b8; text-transform: uppercase; letter-spacing: 2.5px; margin: 18px 0 8px; }
                .row { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
                .row:last-child { border-bottom: none; }
                .label { color: #64748b; }
                .val { color: #0f172a; font-weight: bold; }
                .red { color: #dc2626; }
                .green { color: #16a34a; }
                .divider { border-top: 1px dashed #cbd5e1; margin: 16px 0; }
                .total-section { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin-top: 10px; }
                .total-label { font-size: 10px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
                .total-val { font-size: 22px; font-weight: 900; color: #0f172a; margin-top: 4px; }
                .growth { font-size: 11px; font-weight: bold; color: #16a34a; margin-top: 2px; }
                .footer { text-align: center; font-size: 10px; color: #94a3b8; margin-top: 28px; border-top: 1px solid #e2e8f0; padding-top: 16px; line-height: 1.8; }
                .highlight-box { background: #4f46e5; border-radius: 10px; padding: 16px; color: white; display: flex; justify-content: space-between; align-items: center; margin-top: 14px; }
                @media print { body { padding: 10px; } }
            </style>
            </head><body>
            <div class="wrap">
                <div class="header">
                    <div class="logo">Book<span style="color:#f97316">ooda</span></div>
                    <div class="doc-title">${range.toUpperCase()} FINANCIAL STATEMENT</div>
                    <div class="company">${companyName}</div>
                    <div class="period">${sd.label}</div>
                </div>

                <div class="section-title">Revenue Summary</div>
                <div class="row"><span class="label">Gross Bookings Revenue</span><span class="val">PKR ${sd.revenue.toLocaleString()}</span></div>
                <div class="row"><span class="label">Bookooda Commission (15%)</span><span class="val red">- PKR ${sd.commission.toLocaleString()}</span></div>
                <div class="row"><span class="label">Total Bookings Processed</span><span class="val">${sd.bookings} Trips</span></div>
                <div class="row"><span class="label">Avg. Revenue per Booking</span><span class="val">PKR ${sd.bookings > 0 ? Math.round(sd.revenue / sd.bookings).toLocaleString() : '0'}</span></div>

                <div class="divider"></div>
                <div class="section-title">Fleet Activity</div>
                <div class="row"><span class="label">Active Fleet Size</span><span class="val">${cars.length} Vehicles</span></div>
                <div class="row"><span class="label">Currently Rented</span><span class="val">${rentedFleet} Vehicles</span></div>
                <div class="row"><span class="label">Fleet Utilization Rate</span><span class="val green">${cars.length > 0 ? Math.round((rentedFleet / cars.length) * 100) : 0}%</span></div>

                <div class="divider"></div>
                <div class="section-title">Payout Disbursement</div>
                <div class="row"><span class="label">Disbursement Channel</span><span class="val">${settingsData.bankName || 'HBL Bank'}</span></div>
                <div class="row"><span class="label">Account Title</span><span class="val">${settingsData.accountTitle || companyName}</span></div>
                <div class="row"><span class="label">IBAN</span><span class="val">${settingsData.iban || 'PK89 XXXX XXXX XXXX XXXX XX'}</span></div>
                <div class="row"><span class="label">Period Growth Rate</span><span class="val green">${sd.growth}</span></div>

                <div class="highlight-box">
                    <div>
                        <div class="total-label" style="color:rgba(255,255,255,0.7)">Net Amount Disbursed to Partner</div>
                        <div class="total-val">PKR ${sd.net.toLocaleString()}</div>
                        <div class="growth" style="color:#86efac">${sd.growth} vs previous period</div>
                    </div>
                    <div style="font-size:28px">💳</div>
                </div>

                <div class="footer">
                    Generated on ${generatedOn} · Bookooda Car Rentals Partner Platform<br/>
                    This statement is auto-generated. For disputes: support@bookooda.com
                </div>
            </div>
            <script>window.onload=function(){window.print();setTimeout(function(){window.close();},500);}</script>
            </body></html>
        `);
        printWindow.document.close();
    };

    return (
        <div className="relative font-sans text-slate-800 space-y-6">

            {/* ── TOAST NOTIFICATIONS DRAWER ── */}
            <div className="fixed top-20 right-6 z-[999] space-y-2 pointer-events-none max-w-sm w-full">
                {toasts.map(t => (
                    <div
                        key={t.id}
                        className={`p-4 rounded-2xl shadow-xl border flex items-center gap-3 backdrop-blur-md transition-all duration-300 pointer-events-auto transform translate-y-0 animate-fadeIn
                            ${t.type === 'success' ? 'bg-white/95 border-emerald-500/20 text-slate-800' : ''}
                            ${t.type === 'warning' ? 'bg-white/95 border-amber-500/20 text-slate-800' : ''}
                            ${t.type === 'error' ? 'bg-white/95 border-red-500/20 text-slate-800' : ''}`}
                    >
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0
                            ${t.type === 'success' ? 'bg-emerald-500/10 text-emerald-600' : ''}
                            ${t.type === 'warning' ? 'bg-amber-500/10 text-amber-600' : ''}
                            ${t.type === 'error' ? 'bg-red-500/10 text-red-600' : ''}`}
                        >
                            {t.type === 'success' && <Check className="w-4 h-4 stroke-[3px]" />}
                            {t.type === 'warning' && <AlertCircle className="w-4 h-4" />}
                            {t.type === 'error' && <X className="w-4 h-4 stroke-[3px]" />}
                        </div>
                        <p className="text-xs font-bold leading-relaxed">{t.message}</p>
                    </div>
                ))}
            </div>

            {/* ── LOADER SKELETON LAYER ── */}
            {isLoading && (
                <div className="fixed inset-0 bg-white/60 backdrop-blur-sm z-[998] flex items-center justify-center">
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-9 h-9 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs font-bold text-slate-500 tracking-wider">Syncing Fleet...</span>
                    </div>
                </div>
            )}

            {/* ── EDIT VEHICLE CONFIGURATION MODAL ── */}
            {showEditCarModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[150] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 relative animate-fadeIn flex flex-col gap-5 text-left">
                        <button
                            onClick={() => setShowEditCarModal(false)}
                            className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="space-y-1">
                            <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                                <Settings className="w-5 h-5 text-indigo-650 animate-pulse" />
                                Edit Vehicle Configuration
                            </h3>
                            <p className="text-xs text-slate-400 font-semibold">
                                Update the pricing, active operational status, or reservation schedules for {cars.find(c => c.id === editCarId)?.brand} {cars.find(c => c.id === editCarId)?.model}.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {/* Price field */}
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">Price Per Day (PKR)</label>
                                <input
                                    type="number"
                                    value={editCarPrice}
                                    onChange={(e) => setEditCarPrice(e.target.value)}
                                    className="w-full px-4 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-650 bg-slate-50 focus:outline-none focus:border-indigo-500 transition-all outline-none"
                                />
                            </div>

                            {/* Status field */}
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">Vehicle Status</label>
                                <select
                                    value={editCarStatus}
                                    onChange={(e) => setEditCarStatus(e.target.value)}
                                    className="w-full px-4 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-650 bg-slate-50 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                                >
                                    <option value="Available">Available</option>
                                    <option value="Rented">Rented</option>
                                    <option value="Maintenance">Maintenance</option>
                                    <option value="Unavailable">Unavailable</option>
                                </select>
                            </div>

                            {/* City of Service field */}
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">City of Service</label>
                                <select
                                    value={editCarCity}
                                    onChange={(e) => setEditCarCity(e.target.value)}
                                    className="w-full px-4 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-650 bg-slate-50 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                                >
                                    <option>Islamabad</option>
                                    <option>Rawalpindi</option>
                                    <option>Lahore</option>
                                    <option>Karachi</option>
                                    <option>Peshawar</option>
                                </select>
                            </div>

                            {/* Conditional Dates picker if Rented or Maintenance */}
                            {(editCarStatus === 'Rented' || editCarStatus === 'Maintenance') && (
                                <div className="grid grid-cols-2 gap-3 animate-fadeIn">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-650 uppercase tracking-wider block">Start Date</label>
                                        <input
                                            type="date"
                                            value={editCarStartDate}
                                            onChange={(e) => setEditCarStartDate(e.target.value)}
                                            className="w-full px-3 h-10 border border-slate-200 rounded-xl text-xs font-bold text-slate-650 bg-slate-50 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-650 uppercase tracking-wider block">End Date (Optional)</label>
                                        <input
                                            type="date"
                                            value={editCarReturnDate}
                                            min={editCarStartDate}
                                            onChange={(e) => setEditCarReturnDate(e.target.value)}
                                            className="w-full px-3 h-10 border border-slate-200 rounded-xl text-xs font-bold text-slate-650 bg-slate-50 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Save & Cancel buttons */}
                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setShowEditCarModal(false)}
                                    className="flex-1 px-4 h-11 border border-slate-200 text-slate-500 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer text-center"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveCarEdits}
                                    className="flex-1 px-4 h-11 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer text-center font-black"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── STATUS CHANGE DATE PICKER MODAL ── */}
            {showStatusDateModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[150] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 relative animate-fadeIn flex flex-col gap-5 text-left">
                        <button
                            onClick={() => setShowStatusDateModal(false)}
                            className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="space-y-1">
                            <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-indigo-600 animate-pulse" />
                                {statusModalTargetStatus === 'Rented' ? 'Log Rented Schedule' : 'Schedule Vehicle Maintenance'}
                            </h3>
                            <p className="text-xs text-slate-400 font-semibold">
                                Please specify the expected return or release date for {cars.find(c => c.id === statusModalCarId)?.brand} {cars.find(c => c.id === statusModalCarId)?.model}.
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                    {statusModalTargetStatus === 'Rented' ? 'Expected Rental Return Date' : 'Expected Completion Date'}
                                </label>
                                <input
                                    type="date"
                                    value={statusModalReturnDate}
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={(e) => setStatusModalReturnDate(e.target.value)}
                                    className="w-full px-4 h-11 border border-slate-200 rounded-xl text-xs font-bold text-slate-650 bg-slate-50 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setShowStatusDateModal(false)}
                                    className="flex-1 px-4 h-11 border border-slate-200 text-slate-500 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer text-center"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        if (!statusModalReturnDate) {
                                            showToast('Please pick a valid date.', 'error');
                                            return;
                                        }
                                        updateCarStatus(statusModalCarId, statusModalTargetStatus, statusModalReturnDate);
                                        setShowStatusDateModal(false);
                                        showToast(`Status set to ${statusModalTargetStatus} until ${statusModalReturnDate}!`);
                                    }}
                                    className="flex-1 px-4 h-11 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer text-center"
                                >
                                    Confirm Status
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── MAINTENANCE SCHEDULER SHEET MODAL ── */}
            {showMaintenanceModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[150] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 relative animate-fadeIn flex flex-col gap-5 text-left">
                        <button
                            onClick={() => setShowMaintenanceModal(false)}
                            className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-all"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div>
                            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                                <Wrench className="w-5 h-5 text-indigo-600 animate-bounce" /> Log Maintenance Event
                            </h3>
                            <p className="text-xs text-slate-400 mt-1">Schedules are verified, and the car status will lock automatically.</p>
                        </div>

                        <form onSubmit={submitMaintenanceForm} className="space-y-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Selected Vehicle</label>
                                <select
                                    value={selectedCarForMaint || maintenanceCarId || ''}
                                    onChange={(e) => setSelectedCarForMaint(e.target.value)}
                                    className="w-full h-11 px-4 border border-slate-200 rounded-xl text-sm outline-none bg-slate-50 font-medium"
                                    required
                                >
                                    <option value="" disabled>Choose car</option>
                                    {cars.map(c => (
                                        <option key={c.id} value={c.id}>{c.brand} {c.model} ({c.registrationNumber})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Start Date</label>
                                    <input
                                        type="date"
                                        value={maintenanceForm.startDate}
                                        onChange={(e) => setMaintenanceForm(prev => ({ ...prev, startDate: e.target.value }))}
                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm outline-none bg-slate-50 font-semibold"
                                        required
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Expected End</label>
                                    <input
                                        type="date"
                                        value={maintenanceForm.expectedCompletionDate}
                                        onChange={(e) => setMaintenanceForm(prev => ({ ...prev, expectedCompletionDate: e.target.value }))}
                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm outline-none bg-slate-50 font-semibold"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Work Logs & Notes</label>
                                <textarea
                                    placeholder="e.g. Regular 10,000 km periodic engine tuning, brake shoe replacement, transmission fluid topup."
                                    rows="3"
                                    value={maintenanceForm.notes}
                                    onChange={(e) => setMaintenanceForm(prev => ({ ...prev, notes: e.target.value }))}
                                    className="w-full p-4 border border-slate-200 rounded-xl text-xs outline-none bg-slate-50 font-medium"
                                />
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Service Invoice Receipts</label>
                                <div
                                    onClick={() => setMaintenanceForm(prev => ({ ...prev, file: 'receipt.pdf' }))}
                                    className="border-2 border-dashed border-slate-200 p-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-50 transition-all text-xs font-semibold text-slate-500"
                                >
                                    {maintenanceForm.file ? (
                                        <span className="text-emerald-600 flex items-center gap-1"><Check className="w-4 h-4 stroke-[3px]" /> invoice_logged.pdf</span>
                                    ) : (
                                        <><Paperclip className="w-4 h-4 text-slate-400" /> Click to attach receipt receipt</>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-4 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowMaintenanceModal(false)}
                                    className="w-1/2 h-11 border border-slate-200 hover:bg-slate-50 text-xs font-extrabold text-slate-600 rounded-xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="w-1/2 h-11 bg-indigo-600 hover:bg-indigo-700 text-xs font-extrabold text-white rounded-xl shadow-lg shadow-indigo-500/10 transition-all"
                                >
                                    Log Event
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── PAYMENT PAYOUT RECEIPT MODAL ── */}
            {selectedPayout && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[150] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-sm w-full border border-slate-200 shadow-2xl p-6 relative animate-fadeIn flex flex-col gap-4 text-left">
                        {/* Close Button */}
                        <button
                            onClick={() => setSelectedPayout(null)}
                            className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        {/* Logo / Header */}
                        <div className="text-center pb-3 border-b border-dashed border-slate-200 flex flex-col items-center">
                            <div className="font-black text-xl tracking-tight text-blue-600 flex items-center justify-center gap-1 select-none">
                                <img src="/mainlogo.png" alt="Bookooda Logo" className="h-6 w-auto object-contain" />
                                Book<span className="text-orange-500">ooda</span>
                            </div>
                            <p className="text-[9px] font-black tracking-widest text-slate-400 uppercase mt-1">Official Payout Receipt</p>
                        </div>

                        {/* Payout Details */}
                        <div className="space-y-2 text-xs font-semibold text-slate-650">
                            <div className="flex justify-between">
                                <span className="text-slate-400">Payout ID:</span>
                                <span className="font-mono font-bold text-slate-800">{selectedPayout.id}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Date Paid:</span>
                                <span className="font-bold text-slate-800">{selectedPayout.date}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Channel:</span>
                                <span className="font-bold text-slate-800">{selectedPayout.channel}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Booked By:</span>
                                <span className="font-bold text-slate-800">{selectedPayout.bookedBy}</span>
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="border-t border-dashed border-slate-200 my-1" />

                        {/* Ledger Details */}
                        <div className="space-y-2 text-xs font-semibold text-slate-650">
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-bold">Total Trip Cost:</span>
                                <span className="font-bold text-slate-800">PKR {selectedPayout.tripCost.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-red-600">
                                <span className="text-slate-400">Bookooda Comm. (15%):</span>
                                <span className="font-black">- PKR {selectedPayout.commission.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-amber-600">
                                <span className="text-slate-400">Violations & Fines:</span>
                                <span className="font-black">{selectedPayout.fines > 0 ? `- PKR ${selectedPayout.fines.toLocaleString()}` : 'None'}</span>
                            </div>
                        </div>

                        {/* Double Divider */}
                        <div className="border-t-2 border-double border-slate-800 my-1" />

                        {/* Net Paid */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-1 text-center">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Net Disbursed Amount</span>
                            <h3 className="text-xl font-black text-slate-900">PKR {selectedPayout.amount.toLocaleString()}</h3>
                            <span className="text-[9px] text-slate-500 font-bold block leading-relaxed mt-1">
                                Paid to <strong className="text-slate-700 font-black">{selectedPayout.companyName}</strong>
                            </span>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-2">
                            <button
                                onClick={() => setSelectedPayout(null)}
                                className="flex-1 px-4 h-11 border border-slate-200 text-slate-500 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer text-center"
                            >
                                Close
                            </button>
                            <button
                                onClick={() => handleDownloadPDF(selectedPayout)}
                                className="flex-1 px-4 h-11 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer text-center font-black flex items-center justify-center gap-1.5"
                            >
                                <FileText className="w-4 h-4" /> Download PDF
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── BOOKING DETAIL MODAL ── */}
            {selectedBooking && (() => {
                const bk = selectedBooking;
                const carObj = cars.find(c => c.id === bk.vehicleId);
                const commission = Math.round(bk.totalCost * 0.15);
                const netPaid = bk.totalCost - commission;
                const statusColor = {
                    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
                    Completed: 'bg-blue-50 text-blue-700 border-blue-200',
                    Rejected: 'bg-rose-50 text-rose-700 border-rose-200'
                }[bk.status] || 'bg-slate-50 text-slate-700 border-slate-200';
                return (
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-md z-[150] flex items-center justify-center p-4" onClick={() => setSelectedBooking(null)}>
                        <div
                            className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl relative animate-fadeIn flex flex-col text-left overflow-hidden max-h-[92vh]"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Header band */}
                            <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 px-6 py-5 flex items-start justify-between shrink-0">
                                <div>
                                    <div className="font-black text-xl text-white flex items-center gap-2">
                                        <img src="/mainlogo.png" alt="Bookooda" className="h-5 w-auto brightness-[10]" />
                                        Book<span className="text-orange-300">ooda</span>
                                    </div>
                                    <p className="text-indigo-200 text-[10px] font-bold tracking-widest uppercase mt-1">Booking Confirmation</p>
                                    <p className="text-white font-mono font-black text-sm mt-2">{bk.id}</p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-full text-[9px] font-black border ${statusColor} shrink-0 mt-1`}>{bk.status}</span>
                            </div>

                            {/* Scrollable body */}
                            <div className="overflow-y-auto flex-1 p-5 space-y-4">

                                {/* Customer */}
                                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2.5 flex items-center gap-1"><Users className="w-3 h-3" /> Customer</p>
                                    <div className="space-y-1.5 text-xs">
                                        <div className="flex justify-between"><span className="text-slate-400 font-semibold">Full Name</span><span className="font-bold text-slate-800">{bk.customerName}</span></div>
                                        <div className="flex justify-between"><span className="text-slate-400 font-semibold">Phone</span><span className="font-bold text-slate-800 font-mono">{bk.phone}</span></div>
                                        <div className="flex justify-between"><span className="text-slate-400 font-semibold">Email</span><span className="font-bold text-slate-800 truncate max-w-[55%]">{bk.email || 'N/A'}</span></div>
                                        <div className="flex justify-between"><span className="text-slate-400 font-semibold">Payment</span><span className="font-bold text-emerald-600">{bk.paymentStatus || 'Paid'}</span></div>
                                    </div>
                                </div>

                                {/* Vehicle */}
                                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2.5 flex items-center gap-1"><Car className="w-3 h-3" /> Vehicle</p>
                                    <div className="space-y-1.5 text-xs">
                                        <div className="flex justify-between"><span className="text-slate-400 font-semibold">Model</span><span className="font-bold text-indigo-700">{carObj ? `${carObj.brand} ${carObj.model}` : 'Deleted Car'}</span></div>
                                        {carObj && <>
                                            <div className="flex justify-between"><span className="text-slate-400 font-semibold">Year</span><span className="font-bold text-slate-800">{carObj.year}</span></div>
                                            <div className="flex justify-between"><span className="text-slate-400 font-semibold">Reg. No.</span><span className="font-mono font-bold text-slate-800">{carObj.registrationNumber}</span></div>
                                            <div className="flex justify-between"><span className="text-slate-400 font-semibold">Category</span><span className="font-bold text-slate-800">{carObj.category}</span></div>
                                            <div className="flex justify-between"><span className="text-slate-400 font-semibold">Transmission</span><span className="font-bold text-slate-800">{carObj.transmission}</span></div>
                                            <div className="flex justify-between"><span className="text-slate-400 font-semibold">Daily Rate</span><span className="font-bold text-slate-800">PKR {(carObj.pricePerDay || 0).toLocaleString()}/day</span></div>
                                        </>}
                                    </div>
                                </div>

                                {/* Trip */}
                                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2.5 flex items-center gap-1"><Calendar className="w-3 h-3" /> Trip Details</p>
                                    <div className="space-y-1.5 text-xs">
                                        <div className="flex justify-between"><span className="text-slate-400 font-semibold">Start Date</span><span className="font-bold text-slate-800">{bk.startDate}</span></div>
                                        <div className="flex justify-between"><span className="text-slate-400 font-semibold">End Date</span><span className="font-bold text-slate-800">{bk.endDate}</span></div>
                                        <div className="flex justify-between"><span className="text-slate-400 font-semibold">Duration</span><span className="font-bold text-slate-800">{bk.durationDays} Days</span></div>
                                        <div className="flex justify-between"><span className="text-slate-400 font-semibold">Pickup</span><span className="font-bold text-slate-800 text-right max-w-[55%]">{bk.pickupLocation}</span></div>
                                        <div className="flex justify-between"><span className="text-slate-400 font-semibold">Dropoff</span><span className="font-bold text-slate-800 text-right max-w-[55%]">{bk.dropoffLocation}</span></div>
                                    </div>
                                </div>

                                {/* Cost Breakdown */}
                                <div className="rounded-2xl border border-dashed border-slate-300 p-4">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1"><DollarSign className="w-3 h-3" /> Cost Breakdown</p>
                                    <div className="space-y-2 text-xs">
                                        <div className="flex justify-between">
                                            <span className="text-slate-400 font-semibold">Total Trip Cost</span>
                                            <span className="font-bold text-slate-800">PKR {bk.totalCost.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between text-red-600">
                                            <span className="font-semibold">Bookooda Comm. (15%)</span>
                                            <span className="font-black">- PKR {commission.toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <div className="border-t-2 border-double border-slate-800 my-3" />
                                    <div className="bg-indigo-600 rounded-xl p-3 flex items-center justify-between">
                                        <span className="text-xs font-black text-indigo-100">Net to Partner</span>
                                        <span className="text-base font-black text-white">PKR {netPaid.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Footer actions */}
                            <div className="flex gap-3 p-5 border-t border-slate-100 shrink-0 bg-white">
                                <button
                                    onClick={() => setSelectedBooking(null)}
                                    className="flex-1 px-4 h-11 border border-slate-200 text-slate-500 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer"
                                >
                                    Close
                                </button>
                                <button
                                    onClick={() => handleDownloadBookingPDF(bk, carObj)}
                                    className="flex-1 px-4 h-11 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <FileText className="w-4 h-4" /> Download PDF
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* ── TOP ACTION HEADER STATE ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/50 pb-5 text-left">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        Bookooda Car Rentals Partner {verificationStatus === 'approved' ? '🚀' : '🔒'}
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">Manage active listings, log vehicle maintenance, and action bookings.</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                    {/* Simulated Instant Admin Approval toggle */}
                    {verificationStatus !== 'approved' && (
                        <button
                            onClick={simulateInstantApproval}
                            className="px-4 py-2 border-2 border-dashed border-indigo-500 hover:bg-indigo-50 text-indigo-700 text-xs font-extrabold rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                        >
                            <Sparkles className="w-4 h-4" /> Simulate Instant Admin Approval
                        </button>
                    )}

                    {activeTab !== 'add-car' && (
                        <button
                            onClick={() => setActiveTab('add-car')}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-xs font-extrabold text-white rounded-xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                            <Plus className="w-4 h-4" /> Add Vehicle
                        </button>
                    )}
                </div>
            </div>

            {/* ── TAB LAYOUT SWITCHER ── */}
            <div className="bg-white/80 backdrop-blur-md border border-slate-200/50 rounded-2xl p-1.5 flex gap-1 shadow-sm text-left overflow-x-auto scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {[
                    { tab: 'overview', label: 'Dashboard', icon: LayoutDashboard },
                    { tab: 'fleet', label: 'Cars', icon: Car, badge: cars.length },
                    { tab: 'add-car', label: 'Add Car', icon: Plus },
                    { tab: 'bookings', label: 'Bookings', icon: CalendarCheck, badge: requests.filter(r => r.status === 'Pending').length },
                    { tab: 'unavailable', label: 'Cars Statistics', icon: ShieldAlert },
                    { tab: 'analytics', label: 'Analytics', icon: BarChart3 },
                    { tab: 'verification', label: 'Verification', icon: ShieldCheck },
                    { tab: 'earnings', label: 'Earnings', icon: DollarSign },
                    { tab: 'messages', label: 'Messages', icon: Inbox, badge: chats.length },
                    { tab: 'reviews', label: 'Reviews', icon: Star },
                    { tab: 'profile', label: 'Profile', icon: UserCircle }
                ].map(item => (
                    <button
                        key={item.tab}
                        onClick={() => setActiveTab(item.tab)}
                        className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer select-none whitespace-nowrap shrink-0
                            ${activeTab === item.tab
                                ? 'bg-slate-900 text-white shadow-sm'
                                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
                    >
                        <item.icon className="w-4 h-4 shrink-0" /> {item.label}
                        {item.badge > 0 && (
                            <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none ${
                                activeTab === item.tab
                                    ? 'bg-white/20 text-white'
                                    : 'bg-indigo-100 text-indigo-700'
                            }`}>
                                {item.badge}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* ── MAIN TAB CORE CONTENTS ── */}
            <div className="transition-all duration-300">

                {/* 1. OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div className="space-y-6 animate-fadeIn">

                        {/* ── DATE RANGE FILTER BAR ── */}
                        <div className="bg-white border border-slate-200/50 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center gap-3 text-left">
                            <div className="flex items-center gap-2 shrink-0">
                                <Calendar className="w-4 h-4 text-indigo-600" />
                                <span className="text-xs font-black text-slate-700 uppercase tracking-wider">Report Period</span>
                            </div>
                            <div className="flex flex-wrap gap-2 flex-1">
                                {['weekly', 'monthly', 'yearly', 'custom'].map(r => (
                                    <button
                                        key={r}
                                        onClick={() => setDashDateRange(r)}
                                        className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer capitalize ${
                                            dashDateRange === r
                                                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                                                : 'bg-slate-50 border border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600'
                                        }`}
                                    >
                                        {r === 'weekly' ? '📅 Weekly' : r === 'monthly' ? '📆 Monthly' : r === 'yearly' ? '🗓️ Yearly' : '🔍 Custom'}
                                    </button>
                                ))}
                            </div>
                            {dashDateRange === 'custom' && (
                                <div className="flex items-center gap-2 shrink-0">
                                    <input type="date" value={dashDateFrom} onChange={e => setDashDateFrom(e.target.value)}
                                        className="h-9 px-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-indigo-500 bg-slate-50 cursor-pointer" />
                                    <span className="text-slate-400 font-bold text-xs">→</span>
                                    <input type="date" value={dashDateTo} onChange={e => setDashDateTo(e.target.value)}
                                        className="h-9 px-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-indigo-500 bg-slate-50 cursor-pointer" />
                                </div>
                            )}
                            <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Showing:</span>
                                <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-[10px] font-black">{statementData[dashDateRange].label}</span>
                            </div>
                        </div>

                        {/* Verification Alert Banner */}
                        {verificationStatus === 'pending' && (
                            <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-2xl p-5 shadow-sm text-left flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fadeIn">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 bg-amber-500 text-white rounded-2xl flex items-center justify-center shrink-0 border border-amber-400 shadow-md shadow-amber-500/20">
                                        <ShieldCheck className="w-6 h-6 animate-pulse" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-1.5">
                                            Business Verification Under Process
                                            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-500 text-white uppercase tracking-wider">Vetting Status</span>
                                        </h3>
                                        <p className="text-xs text-slate-500 leading-relaxed max-w-2xl font-semibold">
                                            Our compliance managers are currently reviewing your SECP business filings, corporate bank records, and official NTN documents.
                                            This normally takes 12–24 business hours. You can already add cars, browse operational lists, and test workflows.
                                        </p>
                                        <div className="flex flex-wrap gap-2 pt-1.5">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-155 text-amber-800 border border-amber-250">
                                                🚨 Missing details: None (Vetting documents list)
                                            </span>
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                                                💬 Admin Feedback: Re-verify NTN registry matches company name if rejected.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={simulateInstantApproval}
                                    className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-white text-[10px] font-black rounded-xl shadow-md transition-all shrink-0 cursor-pointer self-start md:self-center select-none active:scale-95"
                                >
                                    Approve Now (Testing)
                                </button>
                            </div>
                        )}

                        {/* Enhanced Stats Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {[
                                {
                                    title: 'Total Fleet',
                                    val: totalFleet,
                                    sub: `${availableFleet} Available · ${rentedFleet} Rented`,
                                    badge: `${maintFleet} in Maint.`,
                                    badgeColor: 'bg-rose-50 text-rose-600 border-rose-100',
                                    color: 'from-indigo-500 to-indigo-600',
                                    icon: Car,
                                    growth: '+1 this month'
                                },
                                {
                                    title: 'Period Bookings',
                                    val: statementData[dashDateRange].bookings,
                                    sub: `${activeRentals} Active · ${requests.filter(r=>r.status==='Completed').length} Completed`,
                                    badge: `${requests.filter(r=>r.status==='Pending').length} Pending`,
                                    badgeColor: 'bg-amber-50 text-amber-600 border-amber-100',
                                    color: 'from-blue-500 to-blue-600',
                                    icon: CalendarCheck,
                                    growth: statementData[dashDateRange].growth
                                },
                                {
                                    title: 'Gross Revenue',
                                    val: `PKR ${formatCurrency(statementData[dashDateRange].revenue)}`,
                                    sub: `Net: PKR ${formatCurrency(statementData[dashDateRange].net)}`,
                                    badge: statementData[dashDateRange].growth,
                                    badgeColor: 'bg-emerald-50 text-emerald-600 border-emerald-100',
                                    color: 'from-emerald-500 to-teal-500',
                                    icon: DollarSign,
                                    growth: 'After 15% commission'
                                },
                                {
                                    title: 'Avg. Per Booking',
                                    val: `PKR ${statementData[dashDateRange].bookings > 0 ? formatCurrency(Math.round(statementData[dashDateRange].revenue / statementData[dashDateRange].bookings)) : '0'}`,
                                    sub: `Commission: PKR ${formatCurrency(statementData[dashDateRange].commission)}`,
                                    badge: 'Bookooda 15%',
                                    badgeColor: 'bg-rose-50 text-rose-500 border-rose-100',
                                    color: 'from-amber-500 to-orange-500',
                                    icon: TrendingUp,
                                    growth: 'Deducted'
                                }
                            ].map((s, idx) => (
                                <div
                                    key={idx}
                                    className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group text-left relative overflow-hidden flex flex-col gap-3"
                                >
                                    <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${s.color} rounded-l-2xl`} />
                                    <div className="flex items-center justify-between">
                                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 pl-1">{s.title}</span>
                                        <div className={`w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all`}>
                                            <s.icon className="w-4.5 h-4.5 stroke-[1.8]" />
                                        </div>
                                    </div>
                                    <div className="pl-1">
                                        <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none">{s.val}</h3>
                                        <p className="text-[11px] font-semibold text-slate-500 mt-1 leading-tight">{s.sub}</p>
                                    </div>
                                    <div className="flex items-center gap-2 pl-1">
                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black border ${s.badgeColor}`}>{s.badge}</span>
                                        <span className="text-[10px] text-slate-400 font-semibold">{s.growth}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Charts row */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Revenue Bar Chart */}
                            <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm text-left">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h4 className="text-sm font-black text-slate-800 tracking-tight">Revenue Trend</h4>
                                        <p className="text-[11px] font-medium text-slate-400 mt-0.5">Monthly gross earnings breakdown</p>
                                    </div>
                                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-lg">↑ {statementData[dashDateRange].growth}</span>
                                </div>
                                <ResponsiveContainer width="100%" height={240}>
                                    <BarChart data={monthlyData} barSize={28}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} tickFormatter={(v) => `${v / 1000}K`} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontSize: 12 }}
                                            formatter={(value) => [`PKR ${value.toLocaleString()}`, 'Revenue']}
                                        />
                                        <Bar dataKey="revenue" fill="url(#barGrad)" radius={[6, 6, 0, 0]}>
                                            <defs>
                                                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#6366f1" />
                                                    <stop offset="100%" stopColor="#4f46e5" />
                                                </linearGradient>
                                            </defs>
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Fleet Donut + Quick Stats */}
                            <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm text-left">
                                <div className="mb-4">
                                    <h4 className="text-sm font-black text-slate-800 tracking-tight">Fleet Class Distribution</h4>
                                    <p className="text-[11px] font-medium text-slate-400 mt-0.5">Breakdown by vehicle categories</p>
                                </div>
                                {pieData.length > 0 ? (
                                    <div className="flex flex-col sm:flex-row items-center justify-around gap-6 h-[240px]">
                                        <ResponsiveContainer width="100%" height={170} className="max-w-[170px]">
                                            <PieChart>
                                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={72} paddingAngle={4} dataKey="value" stroke="none">
                                                    {pieData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="space-y-2.5 text-left flex-1">
                                            {pieData.map((d, i) => (
                                                <div key={i} className="flex items-center gap-2">
                                                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                                                    <div>
                                                        <span className="text-xs font-black text-slate-700">{d.name}</span>
                                                        <span className="text-[10px] font-semibold text-slate-400 ml-1.5">{d.value} cars · {Math.round((d.value / totalFleet) * 100)}%</span>
                                                    </div>
                                                </div>
                                            ))}
                                            <div className="pt-2 border-t border-slate-100 mt-2">
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Utilization</div>
                                                <div className="mt-1.5 w-full bg-slate-100 rounded-full h-2">
                                                    <div
                                                        className="bg-indigo-600 h-2 rounded-full transition-all duration-700"
                                                        style={{ width: `${cars.length > 0 ? Math.round((rentedFleet / cars.length) * 100) : 0}%` }}
                                                    />
                                                </div>
                                                <div className="text-xs font-black text-slate-700 mt-1">{cars.length > 0 ? Math.round((rentedFleet / cars.length) * 100) : 0}% Rented</div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center h-[200px] text-xs text-slate-400 font-semibold">
                                        No fleet categories yet. Add vehicles to see distribution.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* ── FINANCIAL STATEMENT CARDS ── */}
                        <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm text-left">
                            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
                                <div>
                                    <h4 className="text-sm font-black text-slate-800 tracking-tight">Financial Statements</h4>
                                    <p className="text-[11px] font-medium text-slate-400 mt-0.5">Download official withdrawal statements · Period: <span className="font-black text-indigo-600">{statementData[dashDateRange].label}</span></p>
                                </div>
                                <button
                                    onClick={() => handleDownloadStatement(dashDateRange)}
                                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer"
                                >
                                    <FileText className="w-3.5 h-3.5" /> Download PDF Statement
                                </button>
                            </div>

                            {/* Statement summary cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                                {[
                                    { period: 'Weekly', range: 'weekly', icon: '📅', color: 'border-blue-100 bg-blue-50/50', titleColor: 'text-blue-700', net: statementData.weekly.net, growth: statementData.weekly.growth },
                                    { period: 'Monthly', range: 'monthly', icon: '📆', color: 'border-indigo-100 bg-indigo-50/50', titleColor: 'text-indigo-700', net: statementData.monthly.net, growth: statementData.monthly.growth },
                                    { period: 'Yearly', range: 'yearly', icon: '🗓️', color: 'border-emerald-100 bg-emerald-50/50', titleColor: 'text-emerald-700', net: statementData.yearly.net, growth: statementData.yearly.growth },
                                ].map(s => (
                                    <div key={s.range} className={`border rounded-2xl p-4 ${s.color} flex flex-col gap-2`}>
                                        <div className="flex items-center justify-between">
                                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{s.icon} {s.period} Statement</span>
                                            <span className={`text-[9px] font-black ${s.titleColor} bg-white border rounded-full px-2 py-0.5`}>{s.growth}</span>
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-semibold text-slate-400">Net Disbursed</div>
                                            <div className={`text-lg font-black ${s.titleColor} tracking-tight`}>PKR {formatCurrency(s.net)}</div>
                                        </div>
                                        <button
                                            onClick={() => handleDownloadStatement(s.range)}
                                            className="mt-1 w-full py-1.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-[10px] font-black hover:bg-slate-50 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                                        >
                                            <FileText className="w-3 h-3" /> Download {s.period} PDF
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {/* Detailed text breakdown for selected period */}
                            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h5 className="text-xs font-black text-slate-800 uppercase tracking-wider">Statement Detail · {statementData[dashDateRange].label}</h5>
                                        <p className="text-[10px] font-medium text-slate-400 mt-0.5">Detailed line-by-line financial breakdown</p>
                                    </div>
                                </div>
                                <div className="space-y-0 divide-y divide-slate-100">
                                    {[
                                        { label: 'Gross Booking Revenue', val: `PKR ${statementData[dashDateRange].revenue.toLocaleString()}`, style: 'font-black text-slate-900' },
                                        { label: 'Bookooda Commission (15%)', val: `- PKR ${statementData[dashDateRange].commission.toLocaleString()}`, style: 'font-bold text-red-500' },
                                        { label: 'Total Bookings Processed', val: `${statementData[dashDateRange].bookings} Trips`, style: 'font-bold text-slate-700' },
                                        { label: 'Avg. Revenue Per Booking', val: `PKR ${statementData[dashDateRange].bookings > 0 ? Math.round(statementData[dashDateRange].revenue / statementData[dashDateRange].bookings).toLocaleString() : 0}`, style: 'font-bold text-slate-700' },
                                        { label: 'Fleet Utilization Rate', val: `${cars.length > 0 ? Math.round((rentedFleet / cars.length) * 100) : 0}%`, style: 'font-bold text-indigo-600' },
                                        { label: 'Period Growth Rate', val: statementData[dashDateRange].growth, style: 'font-black text-emerald-600' },
                                    ].map((row, i) => (
                                        <div key={i} className="flex items-center justify-between py-2.5">
                                            <span className="text-xs font-semibold text-slate-500">{row.label}</span>
                                            <span className={`text-xs ${row.style} font-mono`}>{row.val}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4 bg-indigo-600 rounded-xl p-4 flex items-center justify-between">
                                    <div>
                                        <span className="text-[9px] font-black text-indigo-200 uppercase tracking-widest block">Net Amount Disbursed to Partner</span>
                                        <span className="text-2xl font-black text-white tracking-tight">PKR {statementData[dashDateRange].net.toLocaleString()}</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[10px] font-bold text-indigo-300 block">via {settingsData.bankName || 'HBL Bank'}</span>
                                        <span className="text-xs font-black text-emerald-400">{statementData[dashDateRange].growth} growth</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Recent Pending Applications table */}
                        <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm text-left">
                            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                                <div>
                                    <h4 className="text-sm font-bold text-slate-800">Pending Customer Requests</h4>
                                    <p className="text-xs text-slate-400 font-medium">Verify driver profiles and dates before approval.</p>
                                </div>
                                <button
                                    onClick={() => setActiveTab('bookings')}
                                    className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                                >
                                    Manage Bookings <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>

                            {requests.filter(r => r.status === 'Pending').length === 0 ? (
                                <div className="py-10 text-center flex flex-col items-center justify-center gap-2">
                                    <CheckSquare className="w-10 h-10 text-emerald-500" />
                                    <h4 className="text-xs font-bold text-slate-700">All customer bookings completed!</h4>
                                    <p className="text-[11px] text-slate-400">Newly approved requests will appear here instantly.</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {requests.filter(r => r.status === 'Pending').map(req => {
                                        const matchedCar = cars.find(c => c.id === req.vehicleId);
                                        return (
                                            <div key={req.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 first:pt-0 last:pb-0">
                                                <div className="space-y-1">
                                                    <h4 className="text-xs font-bold text-slate-900">{req.customerName}</h4>
                                                    <p className="text-[11px] text-slate-500">
                                                        Vehicle: <span className="font-bold text-indigo-600">{matchedCar?.brand} {matchedCar?.model}</span> · {req.durationDays} days · {req.startDate} to {req.endDate}
                                                    </p>
                                                    <span className="text-[10px] text-slate-400 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Pickup: {req.pickupLocation}</span>
                                                </div>

                                                <div className="flex items-center gap-3 shrink-0">
                                                    <div className="text-right mr-2">
                                                        <span className="text-[10px] text-slate-400 font-bold block">Grand Total</span>
                                                        <span className="text-sm font-extrabold text-slate-800">PKR {req.totalCost.toLocaleString()}</span>
                                                    </div>
                                                    <button
                                                        onClick={() => handleRejectRequest(req.id)}
                                                        className="px-3 py-1.5 border border-slate-200 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-extrabold transition-all cursor-pointer"
                                                    >
                                                        Decline
                                                    </button>
                                                    <button
                                                        onClick={() => handleAcceptRequest(req.id)}
                                                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-md shadow-indigo-500/10 cursor-pointer"
                                                    >
                                                        Approve
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                    </div>
                )}

                {/* 2. CARS FLEET TAB */}
                {activeTab === 'fleet' && (
                    <div className="space-y-6 animate-fadeIn">

                        {/* Search & Filters */}
                        <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search fleet by brand, model, plates..."
                                    className="w-full h-11 pl-11 pr-4 bg-slate-50 border border-slate-200 focus:bg-white rounded-xl text-sm font-medium focus:border-indigo-500 transition-all outline-none"
                                />
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600">
                                    <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" /> Filters
                                </div>
                                <select className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-600">
                                    <option>All Category</option>
                                    <option>Sedan</option>
                                    <option>SUV</option>
                                    <option>Luxury</option>
                                </select>
                                <select className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-600">
                                    <option>All Status</option>
                                    <option>Available</option>
                                    <option>Rented</option>
                                    <option>Maintenance</option>
                                    <option>Unavailable</option>
                                </select>
                            </div>
                        </div>

                        {/* Fleet Table */}
                        <div className="bg-white border border-slate-200/50 rounded-2xl overflow-hidden shadow-sm">
                            {cars.length === 0 ? (
                                <div className="py-16 text-center flex flex-col items-center justify-center gap-2">
                                    <Car className="w-10 h-10 text-slate-300" />
                                    <h4 className="text-xs font-bold text-slate-700">No vehicles in your operational fleet!</h4>
                                    <p className="text-[11px] text-slate-400">Click "Add Vehicle" to register your first car.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs text-slate-500 border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-440">
                                                <th className="py-3 px-5">Car Name</th>
                                                <th className="py-3 px-5">Model & Specifications</th>
                                                <th className="py-3 px-5">Price Per Day</th>
                                                <th className="py-3 px-5">Status</th>
                                                <th className="py-3 px-5 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 font-semibold">
                                            {cars.map(car => (
                                                <tr key={car.id} className="hover:bg-slate-50/30 transition-colors">
                                                    {/* Car Name Column (with Image & Plates) */}
                                                    <td className="py-4 px-5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-16 h-10 bg-slate-100 rounded-lg overflow-hidden border border-slate-200/60 shrink-0">
                                                                <img
                                                                    src={car.image || 'https://images.unsplash.com/photo-1623860841261-0b5c13e5ad4c?auto=format&fit=crop&q=80&w=600'}
                                                                    alt={car.brand}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            </div>
                                                            <div>
                                                                <span className="font-bold text-slate-800 text-xs block">{car.brand} {car.model}</span>
                                                                <div className="flex items-center gap-1.5 mt-0.5">
                                                                    <span className="font-mono text-[9px] bg-slate-105 text-slate-500 px-1.5 py-0.5 rounded font-bold">
                                                                        {car.registrationNumber}
                                                                    </span>
                                                                    <span className="text-[9px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">
                                                                        {car.category}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Model & Specs Column */}
                                                    <td className="py-4 px-5">
                                                        <div className="space-y-0.5">
                                                            <span className="text-slate-700 block text-xs">{car.year} Model</span>
                                                            <span className="text-[10px] text-slate-400 block font-medium">
                                                                {car.transmission} · {car.fuelType} · {car.seats} Seats
                                                            </span>
                                                        </div>
                                                    </td>

                                                    {/* Price Per Day Column */}
                                                    <td className="py-4 px-5 font-bold text-slate-850 text-xs">
                                                        PKR {car.pricePerDay.toLocaleString()}
                                                    </td>

                                                    {/* Status Column */}
                                                    <td className="py-4 px-5">
                                                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold border inline-block shadow-sm
                                                            ${car.status === 'Available' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : ''}
                                                            ${car.status === 'Rented' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' : ''}
                                                            ${car.status === 'Maintenance' ? 'bg-red-500/10 text-red-600 border-red-500/20' : ''}
                                                            ${car.status === 'Unavailable' ? 'bg-slate-500/10 text-slate-650 border-slate-500/20' : ''}`}
                                                        >
                                                            {car.status}
                                                        </span>
                                                        {car.returnDate && (
                                                            <span className="text-[9px] text-indigo-650 block mt-1 font-mono font-bold">
                                                                Until: {car.returnDate}
                                                            </span>
                                                        )}
                                                    </td>

                                                    {/* Actions Column */}
                                                    <td className="py-4 px-5 text-right whitespace-nowrap">
                                                        <div className="flex items-center justify-end gap-2">
                                                            {/* Edit Button */}
                                                            <button
                                                                onClick={() => {
                                                                    setEditCarId(car.id);
                                                                    setEditCarPrice(car.pricePerDay);
                                                                    setEditCarStatus(car.status);
                                                                    setEditCarCity(car.city || 'Islamabad');
                                                                    setEditCarStartDate(car.startDate || new Date().toISOString().split('T')[0]);
                                                                    setEditCarReturnDate(car.returnDate || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]);
                                                                    setShowEditCarModal(true);
                                                                }}
                                                                className="px-3 py-1.5 border border-slate-200 text-indigo-600 hover:bg-indigo-50 rounded-lg text-[10px] font-black transition-all cursor-pointer"
                                                            >
                                                                Edit
                                                            </button>

                                                            {/* Delete Button */}
                                                            <button
                                                                onClick={() => handleDeleteCar(car.id)}
                                                                className="w-7 h-7 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-100 flex items-center justify-center transition-all cursor-pointer"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                    </div>
                )}

                {/* 3. ADD CAR TAB (LOCKED BY VERIFICATION FLAGGING) */}
                {activeTab === 'add-car' && (
                    <div className="space-y-6 text-left">
                        {verificationStatus !== 'approved' ? (
                            /* ── 6-STEP COMPANY VERIFICATION WIZARD ── */
                            <div className="max-w-4xl mx-auto bg-white border border-slate-200/50 shadow-xl rounded-3xl overflow-hidden animate-fadeIn">

                                {/* Stepper Progress Bar */}
                                <div className="px-8 py-5 border-b border-slate-100 bg-gradient-to-r from-indigo-50/20 to-blue-50/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                                            <Shield className="w-5 h-5 text-indigo-600" /> Corporate Verification Required
                                        </h3>
                                        <p className="text-[11px] text-slate-400">Complete legal profile registration to unlock vehicle listings.</p>
                                    </div>

                                    {/* Number markers */}
                                    <div className="flex items-center gap-1 font-mono">
                                        {[1, 2, 3, 4, 5, 6].map(n => (
                                            <div
                                                key={n}
                                                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-300
                                                    ${verifyStep > n
                                                        ? 'bg-emerald-500 text-white'
                                                        : verifyStep === n
                                                            ? 'bg-indigo-600 text-white shadow-md'
                                                            : 'bg-slate-100 border border-slate-200 text-slate-400'}`}
                                            >
                                                {verifyStep > n ? <Check className="w-4 h-4 stroke-[3px]" /> : n}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-8 space-y-6">
                                    {/* Step 1: Corporate details */}
                                    {verifyStep === 1 && (
                                        <div className="space-y-4 animate-slideIn">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                                    <Building className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-800">Corporate Registered Information</h4>
                                                    <p className="text-xs text-slate-400">Enter NTN tax credentials and registered headquarters.</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Company Name</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. FastWheels Car Rental PVT"
                                                        value={verifyData.companyName}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, companyName: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {verifyErrors.companyName && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.companyName}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Business Type</label>
                                                    <select
                                                        value={verifyData.businessType}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, businessType: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white"
                                                    >
                                                        <option>Registered company</option>
                                                        <option>Individual / freelancer</option>
                                                        <option>Sole proprietorship</option>
                                                        <option>Partnership firm</option>
                                                    </select>
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Company registration number</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. SECP-992288"
                                                        value={verifyData.registrationNumber}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, registrationNumber: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {verifyErrors.registrationNumber && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.registrationNumber}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">National Tax Number (NTN)</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. 1234567-8"
                                                        value={verifyData.ntnNumber}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, ntnNumber: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {verifyErrors.ntnNumber && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.ntnNumber}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5 sm:col-span-2">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Registered Address</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Building 45B, Sector G-11, Islamabad"
                                                        value={verifyData.address}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, address: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {verifyErrors.address && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.address}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">HQ City</label>
                                                    <select
                                                        value={verifyData.city}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, city: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50"
                                                    >
                                                        <option>Islamabad</option>
                                                        <option>Rawalpindi</option>
                                                        <option>Lahore</option>
                                                        <option>Karachi</option>
                                                        <option>Peshawar</option>
                                                    </select>
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Website (Optional)</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. www.fastwheels.com"
                                                        value={verifyData.website}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, website: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 2: Owner details */}
                                    {verifyStep === 2 && (
                                        <div className="space-y-4 animate-slideIn">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                                    <UserCircle className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-800">Business Owner Details</h4>
                                                    <p className="text-xs text-slate-400">Verifying ownership registration.</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Full Name</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Owner Name"
                                                        value={verifyData.ownerName}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, ownerName: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {verifyErrors.ownerName && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.ownerName}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">CNIC Number</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. 37405-1234567-1"
                                                        value={verifyData.ownerCnic}
                                                        onChange={(e) => {
                                                            let val = e.target.value.replace(/[^\d]/g, '');
                                                            if (val.length > 5) val = val.slice(0, 5) + '-' + val.slice(5);
                                                            if (val.length > 13) val = val.slice(0, 13) + '-' + val.slice(13, 14);
                                                            setVerifyData(prev => ({ ...prev, ownerCnic: val }));
                                                        }}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {verifyErrors.ownerCnic && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.ownerCnic}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Email Address</label>
                                                    <input
                                                        type="email"
                                                        placeholder="owner@domain.com"
                                                        value={verifyData.ownerEmail}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, ownerEmail: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {verifyErrors.ownerEmail && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.ownerEmail}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Phone number</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. +92 300 9988776"
                                                        value={verifyData.ownerPhone}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, ownerPhone: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {verifyErrors.ownerPhone && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.ownerPhone}</span>}
                                                </div>
                                            </div>

                                            {/* CNIC front back uploads */}
                                            <div className="grid grid-cols-2 gap-4 pt-3">
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase">CNIC Front Side</label>
                                                    {uploadedDocs.cnicFront ? (
                                                        <div className="border border-slate-200 rounded-xl p-3 flex items-center justify-between bg-slate-50">
                                                            <span className="text-xs truncate max-w-[120px] font-semibold text-emerald-600">{uploadedDocs.cnicFront.name}</span>
                                                            <button type="button" onClick={() => removeDoc('cnicFront')} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                                                        </div>
                                                    ) : (
                                                        <div
                                                            onClick={() => triggerFileSimulate('cnicFront', 'cnic_front_view.jpg')}
                                                            className="border border-dashed border-slate-200 p-4 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-slate-50"
                                                        >
                                                            <UploadCloud className="w-5 h-5 text-slate-400" />
                                                            <span className="text-[10px] font-bold text-slate-600">Click to upload</span>
                                                        </div>
                                                    )}
                                                    {verifyErrors.cnicFront && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.cnicFront}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase">CNIC Back Side</label>
                                                    {uploadedDocs.cnicBack ? (
                                                        <div className="border border-slate-200 rounded-xl p-3 flex items-center justify-between bg-slate-50">
                                                            <span className="text-xs truncate max-w-[120px] font-semibold text-emerald-600">{uploadedDocs.cnicBack.name}</span>
                                                            <button type="button" onClick={() => removeDoc('cnicBack')} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                                                        </div>
                                                    ) : (
                                                        <div
                                                            onClick={() => triggerFileSimulate('cnicBack', 'cnic_back_view.jpg')}
                                                            className="border border-dashed border-slate-200 p-4 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-slate-50"
                                                        >
                                                            <UploadCloud className="w-5 h-5 text-slate-400" />
                                                            <span className="text-[10px] font-bold text-slate-600">Click to upload</span>
                                                        </div>
                                                    )}
                                                    {verifyErrors.cnicBack && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.cnicBack}</span>}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 3: Account Contact Person */}
                                    {verifyStep === 3 && (
                                        <div className="space-y-4 animate-slideIn">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                                    <Mail className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-800">Operational Contacts & Social Handles</h4>
                                                    <p className="text-xs text-slate-400">Account managers and primary contact persons.</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                                {/* Row 1: Manager + Contact Person */}
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Account Manager Name</label>
                                                    <input type="text" placeholder="e.g. Kamran Malik"
                                                        value={verifyData.managerName}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, managerName: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                    {verifyErrors.managerName && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.managerName}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Contact Person Name</label>
                                                    <input type="text" placeholder="Operations Head"
                                                        value={verifyData.contactPerson}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, contactPerson: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                    {verifyErrors.contactPerson && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.contactPerson}</span>}
                                                </div>

                                                {/* Row 2: Contact Phone + Official Email */}
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Contact Mobile Number</label>
                                                    <input type="text" placeholder="+92 300 0000000"
                                                        value={verifyData.contactPhone}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, contactPhone: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                    {verifyErrors.contactPhone && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.contactPhone}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Official Business Email</label>
                                                    <input type="email" placeholder="info@fastwheels.com"
                                                        value={verifyData.officialEmail}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, officialEmail: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                    {verifyErrors.officialEmail && <span className="text-[10px] text-red-500 font-bold">{verifyErrors.officialEmail}</span>}
                                                </div>

                                                {/* Row 3: PTCL + Office Number */}
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">PTCL / Landline Number</label>
                                                    <input type="text" placeholder="e.g. 051-1234567"
                                                        value={verifyData.ptclNumber || ''}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, ptclNumber: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                    <span className="text-[10px] text-slate-400 font-semibold">Landline contact for business verification</span>
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Office / Reception Number</label>
                                                    <input type="text" placeholder="e.g. +92 51 0000000"
                                                        value={verifyData.officeNumber || ''}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, officeNumber: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                    <span className="text-[10px] text-slate-400 font-semibold">Main office reception line</span>
                                                </div>

                                                {/* Row 4: Social links */}
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Google Profile Link (Optional)</label>
                                                    <input type="text" placeholder="https://g.page/..."
                                                        value={verifyData.googleProfile}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, googleProfile: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Facebook Link (Optional)</label>
                                                    <input type="text" placeholder="https://facebook.com/..."
                                                        value={verifyData.facebookLink}
                                                        onChange={(e) => setVerifyData(prev => ({ ...prev, facebookLink: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                </div>
                                            </div>

                                            {/* Account Person Section */}
                                            <div className="mt-2 pt-4 border-t border-slate-100">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                                                        <Users className="w-4 h-4" />
                                                    </div>
                                                    <div>
                                                        <h5 className="text-xs font-black text-slate-800">Accounts / Finance Contact Person</h5>
                                                        <p className="text-[10px] font-medium text-slate-400">Person responsible for financial transactions and payout coordination</p>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div className="flex flex-col gap-1.5">
                                                        <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Account Person Full Name</label>
                                                        <input type="text" placeholder="e.g. Bilal Rasheed"
                                                            value={verifyData.accountPersonName || ''}
                                                            onChange={(e) => setVerifyData(prev => ({ ...prev, accountPersonName: e.target.value }))}
                                                            className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                    </div>
                                                    <div className="flex flex-col gap-1.5">
                                                        <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Account Person Email</label>
                                                        <input type="email" placeholder="accounts@company.com"
                                                            value={verifyData.accountPersonEmail || ''}
                                                            onChange={(e) => setVerifyData(prev => ({ ...prev, accountPersonEmail: e.target.value }))}
                                                            className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                    </div>
                                                    <div className="flex flex-col gap-1.5">
                                                        <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Account Person Mobile</label>
                                                        <input type="text" placeholder="+92 300 0000000"
                                                            value={verifyData.accountPersonPhone || ''}
                                                            onChange={(e) => setVerifyData(prev => ({ ...prev, accountPersonPhone: e.target.value }))}
                                                            className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                    </div>
                                                    <div className="flex flex-col gap-1.5">
                                                        <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Account Person Office Number</label>
                                                        <input type="text" placeholder="e.g. 051-0000000"
                                                            value={verifyData.accountPersonOffice || ''}
                                                            onChange={(e) => setVerifyData(prev => ({ ...prev, accountPersonOffice: e.target.value }))}
                                                            className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 4: Document Verification */}
                                    {verifyStep === 4 && (
                                        <div className="space-y-4 animate-slideIn text-left">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                                    <FileText className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-800">Commercial Documentation Uploads</h4>
                                                    <p className="text-xs text-slate-400">Please upload required legal certificates. Drag and drop is supported.</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                                                {[
                                                    { field: 'regCert', label: 'SECP Registration Certificate', sub: 'Required' },
                                                    { field: 'ntnCert', label: 'NTN Tax Registration Paper', sub: 'Required' },
                                                    { field: 'bizLicense', label: 'Commercial Business License', sub: 'Required' },
                                                    { field: 'insurancePapers', label: 'Fleet Comprehensive Insurance policy', sub: 'Required' }
                                                ].map((d, i) => (
                                                    <div key={i} className="flex flex-col gap-1.5 border border-slate-100 p-4 rounded-2xl bg-slate-50/50">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-xs font-bold text-slate-700">{d.label}</span>
                                                            <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-bold">{d.sub}</span>
                                                        </div>

                                                        {uploadedDocs[d.field] ? (
                                                            <div className="border border-slate-200 bg-white rounded-xl p-3 flex items-center justify-between mt-2 animate-fadeIn">
                                                                <span className="text-xs truncate font-semibold text-emerald-600">{uploadedDocs[d.field].name}</span>
                                                                <button type="button" onClick={() => removeDoc(d.field)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                                                            </div>
                                                        ) : (
                                                            <div
                                                                onClick={() => triggerFileSimulate(d.field, `${d.field}_legal_copy.pdf`)}
                                                                className="border-2 border-dashed border-slate-200 bg-white p-5 rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:border-indigo-500 transition-all mt-2"
                                                            >
                                                                <UploadCloud className="w-6 h-6 text-slate-400" />
                                                                <span className="text-[10px] font-bold text-slate-700">Click or Drag to Upload copy</span>
                                                            </div>
                                                        )}
                                                        {verifyErrors[d.field] && <span className="text-[10px] text-red-500 font-bold mt-1">{verifyErrors[d.field]}</span>}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 5: Company Images */}
                                    {verifyStep === 5 && (
                                        <div className="space-y-4 animate-slideIn">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                                    <Camera className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-800">Company & Workspace Gallery</h4>
                                                    <p className="text-xs text-slate-400">Pictures of office setup, team members, and logistics garages.</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-left">
                                                {[
                                                    { field: 'officePhoto', label: 'Office Picture', placeholder: 'office_main.jpg' },
                                                    { field: 'garagePhoto', label: 'Garage Picture', placeholder: 'garage_fleet_bay.jpg' },
                                                    { field: 'brandLogo', label: 'Official Brand Logo', placeholder: 'brand_logo.png' }
                                                ].map((img, i) => (
                                                    <div key={i} className="flex flex-col gap-1.5 border border-slate-100 p-4 rounded-2xl bg-slate-50/50">
                                                        <span className="text-xs font-bold text-slate-700">{img.label}</span>

                                                        {uploadedImages[img.field] ? (
                                                            <div className="border border-slate-200 bg-white rounded-xl p-3 flex flex-col gap-2 mt-2 animate-fadeIn relative">
                                                                <span className="text-xs font-semibold text-emerald-600 truncate">{uploadedImages[img.field].name}</span>
                                                                <div className="w-full h-20 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
                                                                    <span className="text-[10px] text-slate-400 font-bold uppercase">{img.field} uploaded</span>
                                                                </div>
                                                                <button type="button" onClick={() => removeImage(img.field)} className="absolute top-2 right-2 p-1 bg-red-50 hover:bg-red-100 rounded-lg text-red-500"><X className="w-3.5 h-3.5" /></button>
                                                            </div>
                                                        ) : (
                                                            <div
                                                                onClick={() => triggerFileSimulate(img.field, img.placeholder, false)}
                                                                className="border-2 border-dashed border-slate-200 bg-white p-6 rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:border-indigo-500 transition-all mt-2"
                                                            >
                                                                <Camera className="w-5 h-5 text-slate-400" />
                                                                <span className="text-[10px] font-bold text-slate-700">Add picture</span>
                                                            </div>
                                                        )}
                                                        {verifyErrors[img.field] && <span className="text-[10px] text-red-500 font-bold mt-1">{verifyErrors[img.field]}</span>}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 6: Review and Submit */}
                                    {verifyStep === 6 && (
                                        <div className="space-y-4 animate-slideIn">
                                            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                                                <Award className="w-6 h-6 text-indigo-600" />
                                                <div className="text-left">
                                                    <h4 className="text-sm font-bold text-slate-800">Final Verification Review</h4>
                                                    <p className="text-xs text-slate-400 font-medium">Please review all submitted NTN numbers, CNIC profiles, and company attachments.</p>
                                                </div>
                                            </div>

                                            {/* Summary Cards */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                                                <div className="bg-slate-50 rounded-2xl p-4 space-y-2 border border-slate-100">
                                                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Corporate Details</h5>
                                                    <p className="text-xs font-bold text-slate-800">{verifyData.companyName}</p>
                                                    <p className="text-[11px] text-slate-500">{verifyData.address}, {verifyData.city}</p>
                                                    <p className="text-[10px] text-slate-500">NTN ID: {verifyData.ntnNumber}</p>
                                                </div>

                                                <div className="bg-slate-50 rounded-2xl p-4 space-y-2 border border-slate-100">
                                                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Owner & Manager Contacts</h5>
                                                    <p className="text-xs font-bold text-slate-800">{verifyData.ownerName}</p>
                                                    <p className="text-[11px] text-slate-500">CNIC: {verifyData.ownerCnic}</p>
                                                    <p className="text-[10px] text-slate-500">Manager: {verifyData.managerName} ({verifyData.contactPhone})</p>
                                                </div>
                                            </div>

                                            {/* Accept terms */}
                                            <div className="pt-4 flex items-start gap-3 text-left">
                                                <input
                                                    type="checkbox"
                                                    id="terms"
                                                    className="w-4.5 h-4.5 border border-slate-300 rounded text-indigo-600 focus:ring-indigo-500 mt-0.5 cursor-pointer"
                                                />
                                                <label htmlFor="terms" className="text-xs text-slate-500 leading-relaxed font-semibold cursor-pointer select-none">
                                                    I hereby certify that all uploaded SECP commercial licenses, NTN certificates, and identity files represent legally authorized business documentation of our fleet.
                                                </label>
                                            </div>
                                        </div>
                                    )}

                                </div>

                                {/* Wizard Footer controls */}
                                <div className="px-8 py-5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                                    <button
                                        type="button"
                                        onClick={handleVerifyBack}
                                        disabled={verifyStep === 1}
                                        className="px-4.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-xs font-extrabold text-slate-600 hover:text-slate-900 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                                    >
                                        <ChevronLeft className="w-4 h-4" /> Back
                                    </button>

                                    <button
                                        type="button"
                                        onClick={verifyStep === 6 ? submitVerifyWizard : handleVerifyNext}
                                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-xs font-extrabold text-white rounded-xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center gap-1 cursor-pointer"
                                    >
                                        {verifyStep === 6 ? 'Submit Verification' : 'Continue'} <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            /* ── 4-STEP PREMIUM ADD CAR FORM ── */
                            <div className="max-w-3xl mx-auto bg-white border border-slate-200/50 shadow-xl rounded-3xl overflow-hidden animate-fadeIn">
                                <div className="px-8 py-5 border-b border-slate-100 bg-gradient-to-r from-indigo-50/20 to-blue-50/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                                            <Car className="w-5 h-5 text-indigo-600" /> Add New Vehicle to Fleet
                                        </h3>
                                        <p className="text-[11px] text-slate-400">Configure vehicle models, daily rates, and features specs.</p>
                                    </div>

                                    {/* Form Stepper */}
                                    <div className="flex items-center gap-1 font-mono">
                                        {[1, 2, 3, 4].map(n => (
                                            <div
                                                key={n}
                                                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-300
                                                    ${addCarStep > n
                                                        ? 'bg-emerald-500 text-white'
                                                        : addCarStep === n
                                                            ? 'bg-indigo-600 text-white shadow-md'
                                                            : 'bg-slate-100 border border-slate-200 text-slate-400'}`}
                                            >
                                                {addCarStep > n ? <Check className="w-4 h-4 stroke-[3px]" /> : n}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-8 space-y-6">

                                    {/* Step 1: Specs */}
                                    {addCarStep === 1 && (
                                        <div className="space-y-4 animate-slideIn">
                                            <h4 className="text-sm font-bold text-slate-800">Vehicle Specifications</h4>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Brand / Make</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Toyota, Honda, Hyundai"
                                                        value={newCar.brand}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, brand: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {addCarErrors.brand && <span className="text-[10px] text-red-500 font-bold">{addCarErrors.brand}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Model Name</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Corolla Altis, Civic"
                                                        value={newCar.model}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, model: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {addCarErrors.model && <span className="text-[10px] text-red-500 font-bold">{addCarErrors.model}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Model Year</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. 2024"
                                                        value={newCar.year}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, year: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {addCarErrors.year && <span className="text-[10px] text-red-500 font-bold">{addCarErrors.year}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Registration Plate No</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. LHR-24-9099"
                                                        value={newCar.registrationNumber}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, registrationNumber: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {addCarErrors.registrationNumber && <span className="text-[10px] text-red-500 font-bold">{addCarErrors.registrationNumber}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Current Mileage (km)</label>
                                                    <input
                                                        type="number"
                                                        placeholder="e.g. 15000"
                                                        value={newCar.mileage}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, mileage: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {addCarErrors.mileage && <span className="text-[10px] text-red-500 font-bold">{addCarErrors.mileage}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Body category</label>
                                                    <select
                                                        value={newCar.category}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, category: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    >
                                                        <option>Sedan</option>
                                                        <option>SUV</option>
                                                        <option>Hatchback</option>
                                                        <option>Luxury</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 2: Operational Info */}
                                    {addCarStep === 2 && (
                                        <div className="space-y-4 animate-slideIn">
                                            <h4 className="text-sm font-bold text-slate-800">Pricing & Availability Configuration</h4>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Daily Rental Price (PKR)</label>
                                                    <input
                                                        type="number"
                                                        placeholder="e.g. 8000"
                                                        value={newCar.pricePerDay}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, pricePerDay: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {addCarErrors.pricePerDay && <span className="text-[10px] text-red-500 font-bold">{addCarErrors.pricePerDay}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">City Availability</label>
                                                    <select
                                                        value={newCar.city}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, city: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50"
                                                    >
                                                        <option>Islamabad</option>
                                                        <option>Rawalpindi</option>
                                                        <option>Lahore</option>
                                                        <option>Karachi</option>
                                                        <option>Peshawar</option>
                                                    </select>
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Transmission</label>
                                                    <select
                                                        value={newCar.transmission}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, transmission: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50"
                                                    >
                                                        <option>Automatic</option>
                                                        <option>Manual</option>
                                                    </select>
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Fuel Type</label>
                                                    <select
                                                        value={newCar.fuelType}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, fuelType: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50"
                                                    >
                                                        <option>Petrol</option>
                                                        <option>Diesel</option>
                                                        <option>Hybrid</option>
                                                        <option>Electric</option>
                                                    </select>
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Seating Capacity</label>
                                                    <input
                                                        type="number"
                                                        placeholder="5"
                                                        value={newCar.seats}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, seats: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {addCarErrors.seats && <span className="text-[10px] text-red-500 font-bold">{addCarErrors.seats}</span>}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 3: Features & Insurance */}
                                    {addCarStep === 3 && (
                                        <div className="space-y-4 animate-slideIn">
                                            <h4 className="text-sm font-bold text-slate-800">Features Checklist & Insurance details</h4>

                                            <div className="flex flex-wrap gap-2 pt-1">
                                                {['Air Conditioner', 'GPS Navigation', 'Sunroof', 'Backup Camera', 'Bluetooth', 'Leather Seats', 'Cruise Control', 'Airbags'].map(f => {
                                                    const selected = newCar.features.includes(f);
                                                    return (
                                                        <div
                                                            key={f}
                                                            onClick={() => toggleCarFeature(f)}
                                                            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer select-none
                                                                ${selected
                                                                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                                                        >
                                                            {f}
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Insurance Provider</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Adamjee Insurance"
                                                        value={newCar.insuranceProvider}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, insuranceProvider: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {addCarErrors.insuranceProvider && <span className="text-[10px] text-red-500 font-bold">{addCarErrors.insuranceProvider}</span>}
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Policy number</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. POL-992211"
                                                        value={newCar.insurancePolicy}
                                                        onChange={(e) => setNewCar(prev => ({ ...prev, insurancePolicy: e.target.value }))}
                                                        className="h-11 px-4 border border-slate-200 rounded-xl text-sm font-medium outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                                                    />
                                                    {addCarErrors.insurancePolicy && <span className="text-[10px] text-red-500 font-bold">{addCarErrors.insurancePolicy}</span>}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Step 4: Images and Condition */}
                                    {addCarStep === 4 && (
                                        <div className="space-y-4 animate-slideIn">
                                            <h4 className="text-sm font-bold text-slate-800">Upload High-Res Photos</h4>

                                            {/* simulated stock picture selectors */}
                                            <div className="flex gap-2">
                                                {[
                                                    { label: 'Altis White', url: 'https://images.unsplash.com/photo-1623860841261-0b5c13e5ad4c?auto=format&fit=crop&q=80&w=600' },
                                                    { label: 'Tucson Red', url: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=600' },
                                                    { label: 'Civic Black', url: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80&w=600' }
                                                ].map((stock, i) => (
                                                    <button
                                                        key={i}
                                                        type="button"
                                                        onClick={() => handleSimulatedCarImage(stock.url)}
                                                        className="px-3.5 py-2 border border-slate-200 hover:border-indigo-500 rounded-lg text-[10px] font-bold text-slate-600 bg-white hover:bg-indigo-50/20"
                                                    >
                                                        + Add {stock.label} Mock Photo
                                                    </button>
                                                ))}
                                            </div>

                                            {/* Preview Gallery Grid */}
                                            {newCar.images.length > 0 ? (
                                                <div className="grid grid-cols-3 gap-3 mt-4">
                                                    {newCar.images.map((imgUrl, idx) => (
                                                        <div key={idx} className="h-28 bg-slate-100 rounded-xl overflow-hidden relative border border-slate-200 animate-scaleIn">
                                                            <img src={imgUrl} alt="Preview" className="w-full h-full object-cover" />
                                                            <button
                                                                type="button"
                                                                onClick={() => removeCarImage(idx)}
                                                                className="absolute top-2 right-2 p-1 bg-red-650 hover:bg-red-750 text-white rounded-lg transition-all"
                                                            >
                                                                <X className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-10 flex flex-col items-center justify-center gap-2 mt-4 text-slate-400">
                                                    <UploadCloud className="w-10 h-10 text-slate-350 animate-pulse" />
                                                    <span className="text-xs font-bold text-slate-700">Click a Mock Photo button above to simulate drag-drop upload</span>
                                                    <span className="text-[10px] text-slate-400">Supports JPG, PNG up to 5MB</span>
                                                </div>
                                            )}
                                            {addCarErrors.images && <span className="text-[10px] text-red-500 font-bold">{addCarErrors.images}</span>}
                                        </div>
                                    )}

                                </div>

                                <div className="px-8 py-5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                                    <button
                                        type="button"
                                        onClick={handleAddCarBack}
                                        disabled={addCarStep === 1}
                                        className="px-4.5 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-xs font-extrabold text-slate-600 hover:text-slate-900 rounded-xl transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                                    >
                                        <ChevronLeft className="w-4 h-4" /> Back
                                    </button>

                                    <button
                                        type="button"
                                        onClick={addCarStep === 4 ? submitCarForm : handleAddCarNext}
                                        className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-xs font-extrabold text-white rounded-xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center gap-1 cursor-pointer"
                                    >
                                        {addCarStep === 4 ? 'Save & Add Car' : 'Continue'} <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* 4. BOOKINGS TAB */}
                {activeTab === 'bookings' && (
                    <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4 text-left animate-fadeIn">
                        <div>
                            <h3 className="text-sm font-bold text-slate-800">Rental Bookings Ledger</h3>
                            <p className="text-xs text-slate-400">Review driver records and logistics pickup locations.</p>
                        </div>

                        {requests.length === 0 ? (
                            <div className="py-12 text-center text-slate-400">No bookings available.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-bold">
                                            <th className="py-3 px-2">ID</th>
                                            <th className="py-3 px-2">Customer</th>
                                            <th className="py-3 px-2">Car Model</th>
                                            <th className="py-3 px-2">Rental Dates</th>
                                            <th className="py-3 px-2">Pickup / Dropoff</th>
                                            <th className="py-3 px-2">Amount</th>
                                            <th className="py-3 px-2">Status</th>
                                            <th className="py-3 px-2 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50 font-medium">
                                        {requests.map(req => {
                                            const carObj = cars.find(c => c.id === req.vehicleId);
                                            return (
                                                <tr
                                                    key={req.id}
                                                    onClick={() => setSelectedBooking(req)}
                                                    className="hover:bg-indigo-50/40 transition-colors cursor-pointer group"
                                                    title="Click to view full booking details"
                                                >
                                                    <td className="py-3 px-2 font-mono font-bold text-indigo-600 group-hover:text-indigo-700">{req.id}</td>
                                                    <td className="py-3 px-2">
                                                        <p className="font-bold text-slate-800">{req.customerName}</p>
                                                        <span className="text-[10px] text-slate-400 block">{req.phone}</span>
                                                    </td>
                                                    <td className="py-3 px-2 text-indigo-650 font-bold">{carObj ? `${carObj.brand} ${carObj.model}` : 'Deleted car'}</td>
                                                    <td className="py-3 px-2 font-semibold">
                                                        <p>{req.startDate}</p>
                                                        <span className="text-[10px] text-slate-400 block">to {req.endDate} ({req.durationDays} Days)</span>
                                                    </td>
                                                    <td className="py-3 px-2 text-slate-500">
                                                        <p className="truncate max-w-[120px]" title={req.pickupLocation}>Pickup: {req.pickupLocation}</p>
                                                        <span className="text-[10px] text-slate-400 block truncate max-w-[120px]">Dropoff: {req.dropoffLocation}</span>
                                                    </td>
                                                    <td className="py-3 px-2 font-extrabold text-slate-850">PKR {req.totalCost.toLocaleString()}</td>
                                                    <td className="py-3 px-2">
                                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border
                                                            ${req.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : ''}
                                                            ${req.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : ''}
                                                            ${req.status === 'Completed' ? 'bg-blue-50 text-blue-700 border-blue-100' : ''}
                                                            ${req.status === 'Rejected' ? 'bg-rose-50 text-rose-700 border-rose-100' : ''}`}
                                                        >
                                                            {req.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-2 text-right space-x-1.5 whitespace-nowrap" onClick={e => e.stopPropagation()}>
                                                        {req.status === 'Pending' && (
                                                            <>
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); handleRejectRequest(req.id); }}
                                                                    className="px-2 py-1 border border-slate-200 text-rose-600 rounded-lg font-bold hover:bg-rose-50 transition-all cursor-pointer"
                                                                >
                                                                    Reject
                                                                </button>
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); handleAcceptRequest(req.id); }}
                                                                    className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all cursor-pointer"
                                                                >
                                                                    Approve
                                                                </button>
                                                            </>
                                                        )}
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); showToast(`Calling simulated channel for ${req.customerName}`); }}
                                                            className="px-2.5 py-1 border border-slate-200 text-slate-500 rounded-lg font-bold hover:bg-slate-50 transition-all cursor-pointer"
                                                        >
                                                            Contact
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setSelectedBooking(req); }}
                                                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold transition-all cursor-pointer"
                                                            title="View full booking details"
                                                        >
                                                            <Eye className="w-3 h-3 inline" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* 5. CARS STATISTICS TAB */}
                {activeTab === 'unavailable' && (() => {

                    // Build a calendar month view for a given car
                    const buildCarCalendar = (car) => {
                        const now = new Date();
                        const year = now.getFullYear();
                        const month = now.getMonth();
                        const daysInMonth = new Date(year, month + 1, 0).getDate();
                        const firstDayOfWeek = new Date(year, month, 1).getDay();

                        // Find all bookings for this car
                        const carBookings = requests.filter(r => r.vehicleId === car.id && (r.status === 'Approved' || r.status === 'Completed'));

                        const days = [];
                        for (let d = 1; d <= daysInMonth; d++) {
                            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                            let type = 'free'; // default
                            if (car.status === 'Maintenance') type = 'maintenance';
                            carBookings.forEach(bk => {
                                if (dateStr >= bk.startDate && dateStr <= bk.endDate) type = 'rented';
                            });
                            days.push({ d, dateStr, type });
                        }
                        const totalRented = days.filter(d => d.type === 'rented').length;
                        const totalMaint = days.filter(d => d.type === 'maintenance').length;
                        const totalFree = days.filter(d => d.type === 'free').length;
                        const carEarnings = carBookings.reduce((s, bk) => s + (bk.totalCost || 0), 0);
                        const carNetEarnings = Math.round(carEarnings * 0.85);
                        return { days, firstDayOfWeek, daysInMonth, totalRented, totalMaint, totalFree, carEarnings, carNetEarnings, carBookings, year, month };
                    };

                    return (
                        <div className="space-y-6 text-left animate-fadeIn">

                            {/* Car Stats Calendar Modal */}
                            {selectedCarStats && (() => {
                                const cal = buildCarCalendar(selectedCarStats);
                                const monthName = new Date(cal.year, cal.month, 1).toLocaleString('default', { month: 'long', year: 'numeric' });
                                const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                                return (
                                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-md z-[160] flex items-center justify-center p-4" onClick={() => setSelectedCarStats(null)}>
                                        <div
                                            className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden max-h-[92vh] flex flex-col"
                                            onClick={e => e.stopPropagation()}
                                        >
                                            {/* Header */}
                                            <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-5 flex items-start justify-between shrink-0">
                                                <div>
                                                    <div className="text-white font-black text-base">{selectedCarStats.brand} {selectedCarStats.model}</div>
                                                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-0.5">{selectedCarStats.year} · {selectedCarStats.registrationNumber}</div>
                                                    <div className="text-slate-300 text-[11px] font-semibold mt-1">{monthName} Overview</div>
                                                </div>
                                                <button onClick={() => setSelectedCarStats(null)} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-all">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>

                                            {/* Scrollable body */}
                                            <div className="overflow-y-auto flex-1 p-5 space-y-5">

                                                {/* Legend */}
                                                <div className="flex flex-wrap gap-3">
                                                    {[
                                                        { color: 'bg-emerald-400', label: 'Rented / Booked' },
                                                        { color: 'bg-amber-200', label: 'Available / Free' },
                                                        { color: 'bg-red-200', label: 'Maintenance' },
                                                    ].map(l => (
                                                        <div key={l.label} className="flex items-center gap-1.5">
                                                            <div className={`w-3 h-3 rounded-sm ${l.color}`} />
                                                            <span className="text-[10px] font-bold text-slate-500">{l.label}</span>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Calendar Grid */}
                                                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                                                    <div className="grid grid-cols-7 gap-1 mb-2">
                                                        {dayLabels.map(dl => (
                                                            <div key={dl} className="text-center text-[9px] font-black text-slate-400 uppercase py-1">{dl}</div>
                                                        ))}
                                                    </div>
                                                    <div className="grid grid-cols-7 gap-1">
                                                        {/* Empty cells before first day */}
                                                        {Array.from({ length: cal.firstDayOfWeek }).map((_, i) => (
                                                            <div key={`empty-${i}`} />
                                                        ))}
                                                        {/* Day cells */}
                                                        {cal.days.map(({ d, type }) => {
                                                            const bg = type === 'rented'
                                                                ? 'bg-emerald-400 text-white font-black'
                                                                : type === 'maintenance'
                                                                ? 'bg-red-200 text-red-700 font-bold'
                                                                : 'bg-amber-100 text-amber-700 font-semibold';
                                                            return (
                                                                <div
                                                                    key={d}
                                                                    className={`aspect-square rounded-lg flex items-center justify-center text-[11px] ${bg} transition-all`}
                                                                    title={type === 'rented' ? 'Rented' : type === 'maintenance' ? 'Maintenance' : 'Available'}
                                                                >
                                                                    {d}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                {/* Summary Stats */}
                                                <div className="grid grid-cols-3 gap-3">
                                                    {[
                                                        { label: 'Rented Days', val: cal.totalRented, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
                                                        { label: 'Free Days', val: cal.totalFree, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
                                                        { label: 'Maint. Days', val: cal.totalMaint, color: 'text-red-500', bg: 'bg-red-50 border-red-100' },
                                                    ].map(s => (
                                                        <div key={s.label} className={`border rounded-2xl p-3 text-center ${s.bg}`}>
                                                            <div className={`text-2xl font-black ${s.color}`}>{s.val}</div>
                                                            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">{s.label}</div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Booking list this month */}
                                                {cal.carBookings.length > 0 && (
                                                    <div className="space-y-3.5">
                                                        <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Bookings This Month</h5>
                                                        {cal.carBookings.map(bk => (
                                                            <div key={bk.id} className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4.5 space-y-3.5 hover:shadow-md transition-all duration-300">
                                                                <div className="flex items-start justify-between">
                                                                    <div className="space-y-1">
                                                                        <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded uppercase tracking-wider block w-max">{bk.id}</span>
                                                                        <h6 className="text-sm font-extrabold text-slate-900">{bk.customerName}</h6>
                                                                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-semibold mt-1">
                                                                            <span>{bk.phone}</span>
                                                                            {bk.email && (
                                                                                <>
                                                                                    <span className="text-slate-300">•</span>
                                                                                    <span className="text-slate-650">{bk.email}</span>
                                                                                </>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border shadow-sm
                                                                        ${bk.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-250' : ''}
                                                                        ${bk.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-250' : ''}
                                                                        ${bk.status === 'Completed' ? 'bg-blue-50 text-blue-700 border-blue-250' : ''}
                                                                        ${bk.status === 'Rejected' ? 'bg-rose-50 text-rose-700 border-rose-250' : ''}`}
                                                                    >
                                                                        {bk.status}
                                                                    </span>
                                                                </div>

                                                                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-200 text-xs text-slate-600 font-medium">
                                                                    <div className="space-y-1">
                                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Rental Duration</span>
                                                                        <p className="text-slate-800 font-extrabold text-xs">{bk.startDate} — {bk.endDate}</p>
                                                                        <span className="text-[10px] text-slate-500 font-bold block">({bk.durationDays} Days Total)</span>
                                                                    </div>
                                                                    <div className="space-y-1 text-right">
                                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Financial Summary</span>
                                                                        <p className="text-emerald-700 font-black text-sm">PKR {bk.totalCost.toLocaleString()}</p>
                                                                        <span className="text-[10px] text-slate-500 font-bold block">{bk.paymentStatus || 'Paid (via Pre-auth)'}</span>
                                                                    </div>
                                                                </div>

                                                                <div className="pt-3 border-t border-slate-200 flex items-center gap-4 text-xs text-slate-600 font-medium">
                                                                    <div className="flex-1 min-w-0">
                                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Pickup Address</span>
                                                                        <p className="truncate text-slate-800 font-extrabold" title={bk.pickupLocation}>{bk.pickupLocation}</p>
                                                                    </div>
                                                                    <div className="flex-1 min-w-0 text-right">
                                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Dropoff Address</span>
                                                                        <p className="truncate text-slate-800 font-extrabold" title={bk.dropoffLocation}>{bk.dropoffLocation}</p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Earnings Summary */}
                                                <div className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 rounded-3xl p-6 shadow-xl border border-indigo-500/35 group mt-5">
                                                    {/* Glowing dynamic background rings */}
                                                    <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl transition-all duration-500 group-hover:scale-125" />
                                                    <div className="absolute left-1/2 top-0 w-24 h-24 bg-white/5 rounded-full blur-xl" />
                                                    
                                                    <div className="flex items-center justify-between relative z-10">
                                                        <div className="space-y-2">
                                                            <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest block">Total Earnings For This Car</span>
                                                            <span className="text-3xl font-black text-white tracking-tight mt-1 block">PKR {cal.carEarnings.toLocaleString()}</span>
                                                            <div className="flex items-center gap-2 mt-2">
                                                                <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-wider">
                                                                    85% Net Partner Share
                                                                </span>
                                                                <span className="text-xs font-bold text-slate-200">
                                                                    Net Paid: <strong className="text-emerald-300 font-black text-sm">PKR {cal.carNetEarnings.toLocaleString()}</strong>
                                                                </span>
                                                            </div>
                                                            <p className="text-[10px] text-slate-400 font-semibold mt-1">15% platform commission has been deducted automatically.</p>
                                                        </div>
                                                        <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/15 shadow-2xl shrink-0 text-white transition-transform duration-300 group-hover:scale-105">
                                                            <Car className="w-8 h-8 stroke-[2px] text-white" />
                                                        </div>
                                                    </div>
                                                </div>

                                            </div>
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* Header card */}
                            <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                                <div>
                                    <h3 className="text-sm font-black text-slate-800 tracking-tight">Cars Statistics</h3>
                                    <p className="text-xs text-slate-400 font-semibold mt-0.5">Click any car name to view its detailed calendar and earnings. Track rented, maintenance and available days.</p>
                                </div>
                                <div className="flex flex-wrap items-center gap-3 shrink-0">
                                    {/* Search Bar */}
                                    <div className="relative">
                                        <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                        <input
                                            type="text"
                                            placeholder="Search by car name..."
                                            value={carStatsSearch}
                                            onChange={(e) => setCarStatsSearch(e.target.value)}
                                            className="pl-9 pr-8 py-1.5 w-48 sm:w-56 border border-slate-200 rounded-xl text-xs font-bold text-slate-655 bg-slate-50 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all shadow-sm"
                                        />
                                        {carStatsSearch && (
                                            <button 
                                                onClick={() => setCarStatsSearch('')} 
                                                className="absolute right-3 top-2 text-[13px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>

                                    {/* Date Range Filters */}
                                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 rounded-xl px-3 py-1 shadow-sm">
                                        <span className="text-[10px] font-black text-slate-450 uppercase tracking-wider">From:</span>
                                        <input
                                            type="date"
                                            value={carStatsFromDate}
                                            onChange={(e) => setCarStatsFromDate(e.target.value)}
                                            className="border-0 bg-transparent text-xs font-bold text-slate-655 focus:outline-none cursor-pointer"
                                        />
                                        <span className="text-[10px] font-black text-slate-400 px-1">to</span>
                                        <span className="text-[10px] font-black text-slate-450 uppercase tracking-wider">To:</span>
                                        <input
                                            type="date"
                                            value={carStatsToDate}
                                            onChange={(e) => setCarStatsToDate(e.target.value)}
                                            className="border-0 bg-transparent text-xs font-bold text-slate-655 focus:outline-none cursor-pointer"
                                        />
                                        {(carStatsFromDate || carStatsToDate) && (
                                            <button 
                                                onClick={() => { setCarStatsFromDate(''); setCarStatsToDate(''); }} 
                                                className="ml-2 text-[10px] font-bold text-rose-600 hover:underline cursor-pointer select-none"
                                            >
                                                Clear
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Fleet-wide quick stats */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {[
                                    { label: 'Total Fleet', val: cars.length, color: 'text-indigo-600', bg: 'bg-indigo-50 border-indigo-100' },
                                    { label: 'Currently Rented', val: cars.filter(c => c.status === 'Rented').length, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
                                    { label: 'Maintenance', val: cars.filter(c => c.status === 'Maintenance').length, color: 'text-red-500', bg: 'bg-red-50 border-red-100' },
                                    { label: 'Available', val: cars.filter(c => c.status === 'Available').length, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
                                ].map(s => (
                                    <div key={s.label} className={`border rounded-2xl p-4 text-center ${s.bg}`}>
                                        <div className={`text-2xl font-black ${s.color}`}>{s.val}</div>
                                        <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mt-1">{s.label}</div>
                                    </div>
                                ))}
                            </div>

                            {/* All Cars Table */}
                            <div className="bg-white border border-slate-200/50 rounded-2xl overflow-hidden shadow-sm">
                                <div className="p-5 pb-0 flex items-center justify-between">
                                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">All Vehicles</h4>
                                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-bold">{cars.length} Cars</span>
                                </div>
                                <div className="overflow-x-auto p-3">
                                    <table className="w-full text-left text-xs text-slate-500 border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-400">
                                                <th className="py-3 px-2">Vehicle ID</th>
                                                <th className="py-3 px-2">Car Name</th>
                                                <th className="py-3 px-2">Type</th>
                                                <th className="py-3 px-2">Status</th>
                                                <th className="py-3 px-2">Return / Release</th>
                                                <th className="py-3 px-2 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50 font-semibold">
                                            {((carStatsFromDate || carStatsToDate
                                                ? cars.filter(car => {
                                                    const start = carStatsFromDate || carStatsToDate;
                                                    const end = carStatsToDate || carStatsFromDate;
                                                    const hasBooking = requests.some(req => {
                                                        if (req.vehicleId !== car.id) return false;
                                                        if (req.status !== 'Approved' && req.status !== 'Completed' && req.status !== 'Pending') return false;
                                                        return req.startDate <= end && req.endDate >= start;
                                                    });
                                                    const isMaintenance = car.status === 'Maintenance';
                                                    return hasBooking || isMaintenance;
                                                })
                                                : cars
                                            ).filter(car => {
                                                if (!carStatsSearch.trim()) return true;
                                                const query = carStatsSearch.toLowerCase();
                                                return car.brand?.toLowerCase().includes(query) || car.model?.toLowerCase().includes(query);
                                            })).map(car => (
                                                <tr key={car.id} className="hover:bg-indigo-50/30 transition-colors group">
                                                    <td className="py-3 px-2 font-mono font-bold text-slate-400">{car.id}</td>
                                                    <td className="py-3 px-2">
                                                        <button
                                                            onClick={() => setSelectedCarStats(car)}
                                                            className="text-left group/name"
                                                            title="Click to view calendar & stats"
                                                        >
                                                            <span className="font-black text-indigo-600 hover:text-indigo-800 group-hover/name:underline block cursor-pointer transition-colors">{car.brand} {car.model}</span>
                                                            <span className="text-[10px] text-slate-400 block">{car.year} · {car.transmission}</span>
                                                        </button>
                                                    </td>
                                                    <td className="py-3 px-2">
                                                        <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200/50 text-[10px] text-slate-500 font-bold uppercase tracking-wide">{car.category}</span>
                                                    </td>
                                                    <td className="py-3 px-2">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black border
                                                            ${car.status === 'Rented' ? 'bg-amber-50 text-amber-700 border-amber-100' : ''}
                                                            ${car.status === 'Maintenance' ? 'bg-red-50 text-red-700 border-red-100' : ''}
                                                            ${car.status === 'Available' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : ''}`}
                                                        >{car.status}</span>
                                                    </td>
                                                    <td className="py-3 px-2">
                                                        <span className="font-mono text-xs font-bold text-indigo-650">{car.returnDate || '—'}</span>
                                                    </td>
                                                    <td className="py-3 px-2 text-right space-x-1.5">
                                                        <button
                                                            onClick={() => setSelectedCarStats(car)}
                                                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-black rounded-xl transition-all cursor-pointer border border-indigo-100"
                                                        >
                                                            📅 Calendar
                                                        </button>
                                                        {(car.status === 'Rented' || car.status === 'Maintenance') && (
                                                            <button
                                                                onClick={() => { updateCarStatus(car.id, 'Available'); setMaintenanceLogs(prev => prev.filter(l => l.carId !== car.id)); showToast(`${car.brand} ${car.model} set to Available.`); }}
                                                                className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-black rounded-xl transition-all cursor-pointer"
                                                            >
                                                                ✓ Available
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    );
                })()}

                {/* 6. ANALYTICS TAB */}
                {activeTab === 'analytics' && (() => {
                    const weeklyTrendData = [
                        { week: 'Wk 1', revenue: 15000, bookings: 2, utilization: 65 },
                        { week: 'Wk 2', revenue: 28000, bookings: 3, utilization: 72 },
                        { week: 'Wk 3', revenue: 22000, bookings: 2, utilization: 60 },
                        { week: 'Wk 4', revenue: 45000, bookings: 5, utilization: 85 },
                        { week: 'Wk 5', revenue: 38000, bookings: 4, utilization: 78 },
                        { week: 'Wk 6', revenue: 60000, bookings: 6, utilization: 92 },
                        { week: 'Wk 7', revenue: 52000, bookings: 5, utilization: 88 },
                        { week: 'Wk 8', revenue: 75000, bookings: 7, utilization: 95 },
                    ];

                    const lockedCount = cars.filter(c => c.status === 'Rented' || c.status === 'Maintenance').length;

                    return (
                        <div className="space-y-6 text-left animate-fadeIn">
                            {/* Overview Header */}
                            <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                                <div className="space-y-1">
                                    <h3 className="text-sm font-black text-slate-800 tracking-tight flex items-center gap-1.5">
                                        <BarChart3 className="w-4 h-4 text-indigo-600 animate-pulse" /> Advanced Visual Operations Analytics Reports
                                    </h3>
                                    <p className="text-xs text-slate-400 font-semibold">Verify utilization metrics, revenue indexes, dynamic optimization alerts, and preventative logging warnings.</p>
                                </div>
                                <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-xl px-3 py-1.5 text-[10px] font-black text-indigo-700">
                                    <Sparkles className="w-3.5 h-3.5 animate-bounce" /> AI Autopilot Active
                                </div>
                            </div>

                            {/* 1. Statistics KPI Cards Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                                {/* Total Earnings */}
                                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm flex items-center justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-indigo-500 to-indigo-650" />
                                    <div className="space-y-1.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Total Earnings</span>
                                        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">PKR {totalRev.toLocaleString()}</h3>
                                        <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                                            <TrendingUp className="w-3 h-3" /> +12.4% MoM
                                        </span>
                                    </div>
                                    <div className="w-11 h-11 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all duration-300">
                                        <DollarSign className="w-5.5 h-5.5" />
                                    </div>
                                </div>

                                {/* Total Bookings */}
                                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm flex items-center justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-emerald-500 to-emerald-655" />
                                    <div className="space-y-1.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Total Bookings</span>
                                        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{totalBookings} Trips</h3>
                                        <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                                            <TrendingUp className="w-3 h-3" /> +8.2% MoM
                                        </span>
                                    </div>
                                    <div className="w-11 h-11 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-all duration-300">
                                        <CalendarCheck className="w-5.5 h-5.5" />
                                    </div>
                                </div>

                                {/* Utilization Index Rate */}
                                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm flex items-center justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-blue-500 to-blue-650" />
                                    <div className="space-y-1.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Utilization Index</span>
                                        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">83.5%</h3>
                                        <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                                            <TrendingUp className="w-3 h-3" /> Optimal Capacity
                                        </span>
                                    </div>
                                    <div className="w-11 h-11 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all duration-300">
                                        <Car className="w-5.5 h-5.5" />
                                    </div>
                                </div>

                                {/* Active Lockouts */}
                                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm flex items-center justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-rose-500 to-rose-650" />
                                    <div className="space-y-1.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Active Lockouts</span>
                                        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{lockedCount} Locked</h3>
                                        <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                                            <Clock className="w-3 h-3" /> Scheduled downtime
                                        </span>
                                    </div>
                                    <div className="w-11 h-11 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 text-slate-400 group-hover:bg-rose-50 group-hover:text-rose-600 transition-all duration-300">
                                        <ShieldAlert className="w-5.5 h-5.5" />
                                    </div>
                                </div>
                            </div>

                            {/* 2. Charts & Top Ledger Row */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                {/* Left Chart (60% / 2-Span) */}
                                <div className="lg:col-span-2 bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4">
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-800">Weekly Operations & Booking Trend</h4>
                                        <p className="text-xs text-slate-400">Graphed weekly total revenue vs active utilization rate.</p>
                                    </div>

                                    <ResponsiveContainer width="100%" height={280}>
                                        <AreaChart data={weeklyTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.0} />
                                                </linearGradient>
                                                <linearGradient id="colorUtilization" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                            <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                            <Tooltip
                                                contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                                formatter={(value, name) => [name === 'revenue' ? `PKR ${value.toLocaleString()}` : `${value}%`, name === 'revenue' ? 'Revenue' : 'Utilization']}
                                            />
                                            <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                                            <Area type="monotone" dataKey="revenue" name="revenue" stroke="#4F46E5" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                                            <Area type="monotone" dataKey="utilization" name="utilization" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorUtilization)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Right Top Performing Vehicles (40% / 1-Span) */}
                                <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-4">
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-800">Top Performing Fleet Vehicles</h4>
                                        <p className="text-xs text-slate-400">Ranked by utilization counts & net revenue contribution.</p>
                                    </div>

                                    {cars.length === 0 ? (
                                        <div className="py-12 text-center text-slate-400 text-xs font-semibold flex flex-col items-center justify-center gap-1">
                                            <Car className="w-8 h-8 text-slate-300" />
                                            No active vehicle logs.
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {cars.map((car, idx) => {
                                                const bookingsCount = idx === 0 ? 10 : idx === 1 ? 5 : 3;
                                                const earnings = idx === 0 ? 75000 : idx === 1 ? 47500 : 36000;
                                                const utilPct = idx === 0 ? 94 : idx === 1 ? 85 : 72;
                                                return (
                                                    <div key={car.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50/30 hover:bg-slate-50 transition-colors">
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className="w-12 h-8 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                                                                <img src={car.image} alt={car.brand} className="w-full h-full object-cover" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <span className="text-xs font-bold text-slate-800 block truncate">{car.brand} {car.model}</span>
                                                                <span className="text-[9px] text-slate-400 font-bold block">{car.registrationNumber}</span>
                                                            </div>
                                                        </div>
                                                        <div className="text-right shrink-0">
                                                            <span className="text-xs font-black text-slate-800 block">PKR {earnings.toLocaleString()}</span>
                                                            <span className="text-[9px] text-emerald-600 font-black block">{utilPct}% Utilized</span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* 3. Autopilot Business Dynamic Fleet Recommendations */}
                            <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm space-y-4">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                    <div className="space-y-0.5">
                                        <h4 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-1.5">
                                            <Sparkles className="w-4 h-4 text-indigo-650 animate-pulse" /> Bookooda Autopilot - Strategic Insights
                                        </h4>
                                        <p className="text-[11px] text-slate-400 font-semibold">AI-ready operational feedback to maximize revenue and minimize fleet risks.</p>
                                    </div>
                                    <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-black uppercase tracking-wider">
                                        Static sandbox Active
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                    {/* Recommendation 1: Expansion */}
                                    <div className="bg-gradient-to-br from-indigo-50/20 to-blue-50/20 border border-indigo-100/50 p-4.5 rounded-2xl space-y-3 flex flex-col justify-between hover:shadow-sm hover:border-indigo-200 transition-all">
                                        <div className="space-y-1.5">
                                            <span className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-[9px] font-black uppercase tracking-wide inline-block">
                                                🚨 Lahore Expansion Alert
                                            </span>
                                            <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                                                Your SUVs in Lahore (e.g. Kia Sportage) are generating <strong className="text-indigo-700">+40% higher margins</strong> with <strong className="text-indigo-700">95% utilization inquiries</strong> over the past 30 days. Recommend expanding your Lahore SUV registry to capitalize on high wedding/tourism seasons.
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => showToast('Redirecting to Lahore Fleet Marketplace...')}
                                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black rounded-lg transition-all self-start"
                                        >
                                            Explore SUVs
                                        </button>
                                    </div>

                                    {/* Recommendation 2: Pricing */}
                                    <div className="bg-gradient-to-br from-emerald-50/20 to-teal-50/20 border border-emerald-100/50 p-4.5 rounded-2xl space-y-3 flex flex-col justify-between hover:shadow-sm hover:border-emerald-200 transition-all">
                                        <div className="space-y-1.5">
                                            <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-black uppercase tracking-wide inline-block">
                                                📈 Dynamic Pricing Optimization
                                            </span>
                                            <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                                                Toyota Corolla Altis (<span className="font-mono">LHR-24-9081</span>) has maintained <strong className="text-emerald-700">98% utilization</strong> for two consecutive weeks. Dynamic pricing models suggest you can safely increase its daily rate by <strong className="text-emerald-700">+15% (PKR 1,125/day)</strong> without affecting booking volume.
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                const altisIndex = cars.findIndex(c => c.registrationNumber === 'LHR-24-9081');
                                                if (altisIndex >= 0) {
                                                    const updated = [...cars];
                                                    updated[altisIndex].pricePerDay = Math.round(updated[altisIndex].pricePerDay * 1.15);
                                                    setCars(updated);
                                                    localStorage.setItem(fleetKey, JSON.stringify(updated));
                                                    showToast('Dynamic pricing applied: Altis rate increased by +15%!');
                                                } else {
                                                    showToast('Toyota Corolla Altis is not currently in your active fleet.');
                                                }
                                            }}
                                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black rounded-lg transition-all self-start"
                                        >
                                            Apply Optimization
                                        </button>
                                    </div>

                                    {/* Recommendation 3: Risk Tuning */}
                                    <div className="bg-gradient-to-br from-rose-50/20 to-orange-50/20 border border-rose-100/50 p-4.5 rounded-2xl space-y-3 flex flex-col justify-between hover:shadow-sm hover:border-rose-200 transition-all">
                                        <div className="space-y-1.5">
                                            <span className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-[9px] font-black uppercase tracking-wide inline-block">
                                                🔧 Preventative Maintenance Warning
                                            </span>
                                            <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                                                Honda Civic (<span className="font-mono">ISB-23-4512</span>) is approaching <strong className="text-rose-700">30 days of continuous operation</strong> since its last logged tuning event. Consider scheduling a preventative maintenance checkup to avoid unexpected roadside incidents.
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => openMaintenanceSetup('CAR-2')}
                                            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black rounded-lg transition-all self-start"
                                        >
                                            Schedule Tuning
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* 4. Operational KPIs Bottom Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                {[
                                    { label: 'Daily Sales Average', val: 'PKR 5,738 / day', sub: 'Calculated based on active trip durations and pricing.', color: 'border-l-indigo-500' },
                                    { label: 'Customer Satisfaction (CSAT)', val: '4.8 / 5.0 Rating', sub: 'CSAT reviews on car cleanliness, delivery time, and communication.', color: 'border-l-emerald-500' },
                                    { label: 'Fleet Health Index', val: '96.2% Cleanliness', sub: 'Calculated from preventative maintenance checkups and logs.', color: 'border-l-blue-500' }
                                ].map((kpi, i) => (
                                    <div key={i} className={`bg-white border border-slate-200/50 border-l-4 ${kpi.color} rounded-2xl p-5 shadow-sm space-y-2 hover:shadow-md transition-shadow`}>
                                        <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">{kpi.label}</span>
                                        <h4 className="text-base font-black text-slate-900 tracking-tight">{kpi.val}</h4>
                                        <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">{kpi.sub}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })()}

                {/* 7. VERIFICATION TAB */}
                {activeTab === 'verification' && (
                    <div className="space-y-6 text-left animate-fadeIn">
                        <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0 border border-indigo-150">
                                    <ShieldCheck className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-slate-900 tracking-tight">Business Verification Hub</h3>
                                    <p className="text-xs text-slate-400 font-semibold mt-0.5">SECP filings, NTN Tax Registrations, and Legal attachments status.</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-3 border-t border-slate-100">
                                <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                                    <span className="text-[10px] font-bold uppercase text-slate-450 tracking-wider">Account Approval Status</span>
                                    <p className="text-sm font-extrabold text-slate-800 capitalize flex items-center gap-1.5">
                                        <span className={`w-2.5 h-2.5 rounded-full
                                            ${verificationStatus === 'approved' ? 'bg-emerald-500' : ''}
                                            ${verificationStatus === 'pending' ? 'bg-amber-500 animate-pulse' : ''}
                                            ${verificationStatus === 'unverified' ? 'bg-slate-400' : ''}`}
                                        />
                                        {verificationStatus}
                                    </p>
                                </div>

                                <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                                    <span className="text-[10px] font-bold uppercase text-slate-450 tracking-wider">Document Checklist Review</span>
                                    <p className="text-sm font-extrabold text-slate-800">
                                        {verificationStatus === 'approved' ? '5 of 5 Verified' : verificationStatus === 'pending' ? 'Pending Review' : '0 Documents Checked'}
                                    </p>
                                </div>

                                <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                                    <span className="text-[10px] font-bold uppercase text-slate-450 tracking-wider">SECP Registered Name</span>
                                    <p className="text-sm font-extrabold text-slate-800 truncate">
                                        {verifyData.companyName || (user?.name ? user.name : 'Not yet configured')}
                                    </p>
                                </div>
                            </div>

                            {verificationStatus === 'rejected' && (
                                <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl space-y-2">
                                    <h4 className="text-xs font-bold flex items-center gap-1.5"><AlertTriangle className="w-4 h-4 text-red-600" /> Verification Profile Rejected by Admin</h4>
                                    <p className="text-xs text-red-700/80">Owner identity CNIC Front copy or NTN filings tax logs were reported illegible. Please redo the registration wizard below.</p>
                                    <button
                                        onClick={() => {
                                            setVerificationStatus('unverified');
                                            setVerifyStep(1);
                                            localStorage.setItem(bizKey, 'unverified');
                                        }}
                                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-all"
                                    >
                                        Reopen Registration Wizard
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* 8. EARNINGS TAB */}
                {activeTab === 'earnings' && (
                    <div className="space-y-6 text-left animate-fadeIn">

                        {/* Nets */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-2">
                                <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">Net Ledger Balance</span>
                                <h3 className="text-2xl font-black text-slate-900">PKR {(totalRev * 0.85).toLocaleString()}</h3>
                                <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5"><Check className="w-3.5 h-3.5" /> Deducted Bookooda commission (15%)</p>
                            </div>

                            <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-2">
                                <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">Next Scheduled Payout</span>
                                <h3 className="text-2xl font-black text-indigo-650">PKR {((totalRev * 0.85) > 0 ? (totalRev * 0.85 * 0.5) : 0).toLocaleString()}</h3>
                                <p className="text-[10px] text-slate-400 font-bold">Auto-disbursal: Every Thursday</p>
                            </div>

                            <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm space-y-2">
                                <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">Payout Accounts Connected</span>
                                <h3 className="text-sm font-bold text-slate-800 truncate">{settingsData.bankName}</h3>
                                <p className="text-[10px] text-slate-500 font-mono">IBAN: ...{settingsData.iban.slice(-6)}</p>
                            </div>
                        </div>

                        {/* HistoricalPayouts */}
                        <div className="bg-white border border-slate-200/50 rounded-2xl p-5 shadow-sm text-left space-y-4">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-450">Historical operational disbursements</h4>
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-bold">
                                            <th className="py-3 px-2">Payout Reference ID</th>
                                            <th className="py-3 px-2">Date Processed</th>
                                            <th className="py-3 px-2">Disbursement Channel</th>
                                            <th className="py-3 px-2">Amount Paid</th>
                                            <th className="py-3 px-2 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50 font-medium">
                                        {[
                                            {
                                                id: 'PAY-88092',
                                                date: '2026-05-18',
                                                channel: 'HBL Account Transfer',
                                                tripCost: 55000,
                                                commission: 8250,
                                                fines: 1750,
                                                amount: 45000,
                                                bookedBy: 'Muhammad Ahmed',
                                                status: 'Settled'
                                            },
                                            {
                                                id: 'PAY-88011',
                                                date: '2026-05-11',
                                                channel: 'HBL Account Transfer',
                                                tripCost: 38000,
                                                commission: 5700,
                                                fines: 300,
                                                amount: 32000,
                                                bookedBy: 'Ayesha Bibi',
                                                status: 'Settled'
                                            }
                                        ].map(p => (
                                            <tr
                                                key={p.id}
                                                onClick={() => setSelectedPayout({
                                                    ...p,
                                                    companyName: verifyData.companyName || settingsData.accountTitle || 'FastWheels Car Rental PVT'
                                                })}
                                                className="hover:bg-slate-50/80 cursor-pointer transition-all"
                                            >
                                                <td className="py-3 px-2 font-mono font-bold text-slate-500 hover:text-indigo-650 transition-colors">{p.id}</td>
                                                <td className="py-3 px-2 text-slate-650">{p.date}</td>
                                                <td className="py-3 px-2 text-slate-500">{p.channel}</td>
                                                <td className="py-3 px-2 font-extrabold text-slate-850">PKR {p.amount.toLocaleString()}</td>
                                                <td className="py-3 px-2 text-right text-emerald-600 font-bold">Paid</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                    </div>
                )}

                {/* 9. MESSAGES TAB (INTERACTIVE SANDBOX CHAT SYSTEM WITH AUTO REPLY) */}
                {activeTab === 'messages' && (
                    <div className="bg-white border border-slate-200/50 rounded-2xl p-0 shadow-sm text-left h-[530px] flex overflow-hidden animate-fadeIn">

                        {/* Users list */}
                        <div className="w-1/3 border-r border-slate-100 flex flex-col h-full bg-slate-50/50 shrink-0">
                            {/* Search bar inside Sidebar */}
                            <div className="p-4 border-b border-slate-100 bg-white space-y-2">
                                <span className="text-xs font-black uppercase text-slate-400 tracking-wider block">Active Conversations</span>
                                <div className="relative">
                                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        placeholder="Search customer or text..."
                                        value={chatSearchQuery}
                                        onChange={(e) => setChatSearchQuery(e.target.value)}
                                        className="w-full h-9 pl-8 pr-3 text-[11px] font-semibold border border-slate-200 rounded-xl bg-slate-50/60 focus:bg-white focus:border-indigo-500 outline-none transition-colors"
                                    />
                                    {chatSearchQuery && (
                                        <button 
                                            onClick={() => setChatSearchQuery('')}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold p-1 cursor-pointer"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Conversation List */}
                            <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
                                {chats
                                    .filter(c => 
                                        c.customerName.toLowerCase().includes(chatSearchQuery.toLowerCase()) ||
                                        c.lastMessage.toLowerCase().includes(chatSearchQuery.toLowerCase())
                                    )
                                    .map(chat => {
                                        const active = activeChatId === chat.id;
                                        const isOnline = chat.status === 'online';
                                        return (
                                            <div
                                                key={chat.id}
                                                onClick={() => handleChatClick(chat.id)}
                                                className={`p-4 flex items-start gap-3 cursor-pointer transition-all hover:bg-white relative
                                                    ${active ? 'bg-white border-l-4 border-indigo-650' : ''}`}
                                            >
                                                {/* Profile Avatar with Online/Offline indicator dot */}
                                                <div className="relative shrink-0">
                                                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-xs">
                                                        {chat.avatarText}
                                                    </div>
                                                    <span className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-white
                                                        ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} 
                                                    />
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-xs font-extrabold text-slate-800 block truncate">{chat.customerName}</span>
                                                        <span className="text-[9px] text-slate-400 font-bold">{chat.time}</span>
                                                    </div>
                                                    <p className="text-[10px] text-slate-400 truncate mt-0.5 font-semibold">{chat.lastMessage}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                {chats.filter(c => 
                                    c.customerName.toLowerCase().includes(chatSearchQuery.toLowerCase()) ||
                                    c.lastMessage.toLowerCase().includes(chatSearchQuery.toLowerCase())
                                ).length === 0 && (
                                    <div className="p-8 text-center text-slate-400 font-bold text-xs">
                                        No matching chats found.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Chats active box */}
                        <div className="flex-1 flex flex-col h-full bg-white relative">
                            {activeChatId ? (
                                <>
                                    {/* Chat Header */}
                                    {(() => {
                                        const activeChat = chats.find(c => c.id === activeChatId);
                                        const isOnline = activeChat?.status === 'online';
                                        return (
                                            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/50">
                                                {/* User Identity */}
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-650 flex items-center justify-center font-black text-xs shrink-0">
                                                        {activeChat?.avatarText}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="text-xs font-black text-slate-800 block leading-none">
                                                                {activeChat?.customerName}
                                                            </span>
                                                            <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                                        </div>
                                                        <span className="text-[9px] text-slate-450 font-bold flex items-center gap-1 mt-1 leading-none">
                                                            {isOnline ? 'Online • Active Now' : `Offline • ${activeChat?.lastOnline}`}
                                                            <span className="text-slate-300">|</span>
                                                            <span className="cursor-pointer hover:text-indigo-600 underline font-mono text-[9px]" onClick={() => {
                                                                navigator.clipboard.writeText(activeChat?.phone);
                                                                showToast(`Phone copied: ${activeChat?.phone}`);
                                                            }}>
                                                                {activeChat?.phone}
                                                            </span>
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Actions Panel (Call, Video, Search inside chat) */}
                                                <div className="flex items-center gap-3">
                                                    {/* In-chat search box */}
                                                    <div className="relative hidden md:block">
                                                        <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                                        <input
                                                            type="text"
                                                            placeholder="Search messages..."
                                                            value={msgSearchQuery}
                                                            onChange={(e) => setMsgSearchQuery(e.target.value)}
                                                            className="h-8 pl-7 pr-3 text-[10px] font-semibold border border-slate-200 rounded-lg outline-none bg-white focus:border-indigo-500 w-32 focus:w-44 transition-all"
                                                        />
                                                        {msgSearchQuery && (
                                                            <button 
                                                                onClick={() => setMsgSearchQuery('')}
                                                                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                                                            >
                                                                <X className="w-2.5 h-2.5" />
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Simulated Voice Call Option */}
                                                    <button
                                                        onClick={() => showToast(`Initiating secure voice call to ${activeChat?.customerName} (${activeChat?.phone})...`, 'info')}
                                                        title="Voice Call"
                                                        className="w-8 h-8 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 flex items-center justify-center transition-all cursor-pointer"
                                                    >
                                                        <Phone className="w-3.5 h-3.5" />
                                                    </button>

                                                    {/* Simulated Video Call Option */}
                                                    <button
                                                        onClick={() => showToast(`Initiating direct video consultation with ${activeChat?.customerName}...`, 'info')}
                                                        title="Video Call"
                                                        className="w-8 h-8 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 flex items-center justify-center transition-all cursor-pointer"
                                                    >
                                                        <Video className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })()}

                                    {/* Chat bubble body */}
                                    <div className="flex-1 overflow-y-auto p-5 space-y-3.5 bg-slate-50/20">
                                        {/* Matches indicator for Search inside Chat */}
                                        {msgSearchQuery && (
                                            <div className="bg-amber-50 border border-amber-200 p-2 rounded-xl text-[10px] text-amber-800 text-center font-bold">
                                                Filtering messages containing: "{msgSearchQuery}"
                                            </div>
                                        )}

                                        {chats
                                            .find(c => c.id === activeChatId)?.messages
                                            .filter(m => !msgSearchQuery || m.text.toLowerCase().includes(msgSearchQuery.toLowerCase()))
                                            .map((m, i) => {
                                                const isMe = m.sender === 'vendor';
                                                const isFile = m.isFile;

                                                return (
                                                    <div
                                                        key={i}
                                                        className={`max-w-[75%] p-3.5 rounded-2xl text-xs leading-relaxed font-semibold shadow-sm animate-scaleIn relative flex flex-col gap-1.5
                                                            ${isMe
                                                                ? 'bg-indigo-600 text-white rounded-br-none self-end'
                                                                : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none self-start'}`}
                                                    >
                                                        {isFile ? (
                                                            /* High fidelity attachment card bubble */
                                                            <div className="flex flex-col gap-2">
                                                                <div className="flex items-center gap-2.5 p-2 rounded-xl bg-black/10 text-white">
                                                                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                                                                        <FileText className="w-4.5 h-4.5 text-white" />
                                                                    </div>
                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="font-extrabold truncate text-[11px] text-white leading-tight">{m.fileName}</p>
                                                                        <p className="text-[9px] text-indigo-200 font-bold mt-0.5">{m.fileSize}</p>
                                                                    </div>
                                                                </div>
                                                                <button
                                                                    onClick={() => showToast(`Downloading document: ${m.fileName}`)}
                                                                    className="w-full py-1 text-center bg-white/20 hover:bg-white/30 text-[10px] text-white rounded-lg transition-all font-black"
                                                                >
                                                                    Download Document
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            /* Normal text message */
                                                            <p className="whitespace-pre-line">{m.text}</p>
                                                        )}

                                                        {/* Status Ticks Checkmark & Delivery Times */}
                                                        <div className="flex items-center justify-end gap-1 mt-0.5 self-end shrink-0">
                                                            <span className={`text-[9px] font-bold ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                                                                {m.time}
                                                            </span>
                                                            {isMe && (
                                                                <>
                                                                    {m.status === 'sent' && (
                                                                        <Check className="w-3 h-3 text-indigo-300" title="Sent" />
                                                                    )}
                                                                    {m.status === 'delivered' && (
                                                                        <CheckCheck className="w-3 h-3 text-indigo-300" title="Delivered" />
                                                                    )}
                                                                    {m.status === 'read' && (
                                                                        <CheckCheck className="w-3 h-3 text-emerald-400" title="Seen" />
                                                                    )}
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}

                                        {isTyping && (
                                            <div className="bg-white border border-slate-200 text-slate-500 rounded-2xl rounded-bl-none px-4 py-2.5 max-w-fit text-xs font-bold self-start animate-pulse flex items-center gap-1.5">
                                                <div className="flex gap-1">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                                                </div>
                                                customer typing...
                                            </div>
                                        )}
                                    </div>

                                    {/* Uploading simulated progress banner */}
                                    {chatUploadProgress > 0 && (
                                        <div className="px-4 py-2 bg-indigo-50 border-t border-indigo-100 flex flex-col gap-1 text-[10px] text-indigo-850 font-bold shrink-0">
                                            <div className="flex justify-between items-center">
                                                <span className="flex items-center gap-1"><UploadCloud className="w-3.5 h-3.5 text-indigo-600 animate-bounce" /> Uploading: <strong>{chatUploadingFile}</strong></span>
                                                <span>{chatUploadProgress}%</span>
                                            </div>
                                            <div className="w-full bg-indigo-100 h-1.5 rounded-full overflow-hidden">
                                                <div className="bg-indigo-600 h-full rounded-full transition-all duration-150" style={{ width: `${chatUploadProgress}%` }} />
                                            </div>
                                        </div>
                                    )}

                                    {/* Attachment Floating Trigger Menu */}
                                    {showAttachmentMenu && (
                                        <div className="absolute bottom-16 left-4 bg-white border border-slate-200 shadow-xl rounded-2xl p-2 z-[60] w-52 animate-fadeIn flex flex-col gap-0.5 text-xs text-left font-bold">
                                            <span className="text-[9px] uppercase tracking-wider text-slate-400 p-2 block">Upload Vetting Records</span>
                                            <button 
                                                onClick={() => handleSendAttachment('driver_license_vetted.pdf')}
                                                className="w-full px-3 py-2 text-left hover:bg-slate-50 text-slate-700 rounded-lg flex items-center gap-2 cursor-pointer"
                                            >
                                                🚗 Driver License Copy
                                            </button>
                                            <button 
                                                onClick={() => handleSendAttachment('rental_terms_signed.pdf')}
                                                className="w-full px-3 py-2 text-left hover:bg-slate-50 text-slate-700 rounded-lg flex items-center gap-2 cursor-pointer"
                                            >
                                                📄 Signed Rental Agreement
                                            </button>
                                            <button 
                                                onClick={() => handleSendAttachment('handover_checklist_front.jpg')}
                                                className="w-full px-3 py-2 text-left hover:bg-slate-50 text-slate-700 rounded-lg flex items-center gap-2 cursor-pointer"
                                            >
                                                📸 Handover Photos Registry
                                            </button>
                                            <button 
                                                onClick={() => handleSendAttachment('invoice_receipt_log.xlsx')}
                                                className="w-full px-3 py-2 text-left hover:bg-slate-50 text-slate-700 rounded-lg flex items-center gap-2 cursor-pointer"
                                            >
                                                📁 General Business Document
                                            </button>
                                            <button 
                                                type="button"
                                                onClick={() => document.getElementById('chat-mobile-file-input').click()}
                                                className="w-full px-3 py-2 text-left hover:bg-indigo-50 text-indigo-700 rounded-lg flex items-center gap-2 cursor-pointer border-t border-slate-100 mt-1"
                                            >
                                                <UploadCloud className="w-3.5 h-3.5 text-indigo-650" /> 📱 Upload from Device
                                            </button>
                                        </div>
                                    )}

                                    {/* Chat Input form panel */}
                                    <form onSubmit={sendChatMessage} className="p-4 border-t border-slate-100 flex items-center gap-3 shrink-0 bg-white">
                                        {/* Hidden native/mobile file uploader */}
                                        <input
                                            type="file"
                                            id="chat-mobile-file-input"
                                            className="hidden"
                                            onChange={handleNativeMobileUpload}
                                        />

                                        {/* Paperclip attachment clip */}
                                        <button
                                            type="button"
                                            onClick={() => setShowAttachmentMenu(prev => !prev)}
                                            className={`w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer transition-all border shrink-0
                                                ${showAttachmentMenu ? 'bg-indigo-50 border-indigo-250 text-indigo-650' : 'border-slate-200 text-slate-400 hover:text-slate-650 hover:bg-slate-50'}`}
                                            title="Attach document/license"
                                        >
                                            <Paperclip className="w-4.5 h-4.5" />
                                        </button>

                                        <input
                                            type="text"
                                            placeholder="Write a message to customer..."
                                            value={chatInput}
                                            onChange={(e) => setChatInput(e.target.value)}
                                            className="flex-1 h-11 px-4 border border-slate-200 rounded-xl text-xs outline-none bg-slate-50 focus:bg-white focus:border-indigo-500 font-semibold"
                                        />
                                        <button
                                            type="submit"
                                            className="w-11 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-500/10 cursor-pointer shrink-0 transition-all active:scale-95"
                                        >
                                            <Send className="w-4.5 h-4.5" />
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center gap-2 text-slate-400">
                                    <MessageSquare className="w-10 h-10 text-slate-300 animate-bounce" />
                                    <span className="text-xs font-bold text-slate-500">Please choose a conversation to start B2B chat.</span>
                                </div>
                            )}
                        </div>

                    </div>
                )}

                {/* 10. PROFILE TAB */}
                {activeTab === 'profile' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left animate-fadeIn">

                        {/* Left Column: Avatar/Logo Uploader, Verification Vetting Status & Help Support */}
                        <div className="lg:col-span-1 bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm space-y-6 flex flex-col justify-between">
                            <div className="space-y-6">
                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-150 pb-2 flex items-center gap-1.5">
                                        <ShieldCheck className="w-4 h-4 text-indigo-650" /> Compliance & Vetting Status
                                    </h4>
                                    <p className="text-[10px] text-slate-400 font-semibold mt-1">
                                        Monitor your regulatory approval status and update company operational profile.
                                    </p>
                                </div>

                                {/* Profile Avatar / Logo Uploader Card */}
                                <div className="flex flex-col items-center gap-3 bg-slate-50/50 border border-slate-100 p-5 rounded-2xl relative group">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Company Logo / Profile Image</span>
                                    <div className="relative w-28 h-28 rounded-full overflow-hidden border-2 border-white shadow-md group/img cursor-pointer bg-slate-100 flex items-center justify-center">
                                        <img
                                            src={verifyData.logoUrl || 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&q=80&w=200'}
                                            alt="Company Logo"
                                            className="w-full h-full object-cover transition-transform group-hover/img:scale-105"
                                        />
                                        <div
                                            onClick={() => {
                                                const presets = [
                                                    'https://images.unsplash.com/photo-1623860841261-0b5c13e5ad4c?auto=format&fit=crop&q=80&w=200',
                                                    'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=200',
                                                    'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80&w=200',
                                                    'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&q=80&w=200'
                                                ];
                                                const nextLogo = presets[Math.floor(Math.random() * presets.length)];
                                                setVerifyData(prev => ({ ...prev, logoUrl: nextLogo }));
                                                showToast('New Company Logo/Profile Image uploaded!');
                                            }}
                                            className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-black"
                                        >
                                            <Camera className="w-5 h-5 mr-1" /> UPLOAD
                                        </div>
                                    </div>
                                    <span className="text-[9px] text-slate-400 font-bold">Click logo to upload/change</span>
                                </div>

                                {/* Verification Status Badge Card */}
                                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-[10px] font-bold uppercase text-slate-450 tracking-wider">Vetting Approval</span>
                                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border capitalize shadow-sm
                                            ${verificationStatus === 'approved' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : ''}
                                            ${verificationStatus === 'pending' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20 animate-pulse' : ''}
                                            ${verificationStatus === 'unverified' ? 'bg-slate-500/10 text-slate-600 border-slate-500/20' : ''}`}
                                        >
                                            {verificationStatus}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs font-semibold text-slate-650 border-t border-slate-100 pt-2.5">
                                        <span className="text-slate-400">Registration Date:</span>
                                        <span className="font-mono text-slate-700">{verifyData.registrationDate || '2026-05-12'}</span>
                                    </div>
                                </div>

                                {/* Uploaded Documents List */}
                                <div className="space-y-2">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Verified Uploaded Documents</span>
                                    <div className="space-y-1.5">
                                        {[
                                            { label: 'Trade License', file: 'SECP_Incorporation.pdf' },
                                            { label: 'National ID / Passport', file: 'CNIC_Owner_Copy.pdf' },
                                            { label: 'Tax NTN Certificate', file: 'NTN_Registry.pdf' }
                                        ].map((doc, idx) => (
                                            <div key={idx} className="flex items-center justify-between p-2.5 border border-slate-100 bg-slate-50/30 rounded-xl text-[10px] font-bold text-slate-500 select-none">
                                                <span className="truncate flex items-center gap-1.5">
                                                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                                                    {doc.label}
                                                </span>
                                                <span className="text-emerald-600 font-extrabold flex items-center gap-0.5 shrink-0">
                                                    <Check className="w-3.5 h-3.5 stroke-[3px]" /> Verified
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Customer Support Info Card with Dynamic Hover Tooltip */}
                            <div className="relative group mt-6">
                                <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-2xl flex flex-col items-center gap-2 text-center transition-colors group-hover:bg-slate-100/50 cursor-help">
                                    <Info className="w-4 h-4 text-indigo-650" />
                                    <p className="text-[11px] font-semibold text-slate-500 leading-relaxed">
                                        To update company verification details, please contact{" "}
                                        <span
                                            onClick={() => showToast('Connecting to Bookooda Customer Support... Please wait.')}
                                            className="text-indigo-650 font-extrabold hover:underline"
                                        >
                                            Bookooda Customer Support
                                        </span>.
                                    </p>
                                    <button
                                        onClick={() => showToast('Redirecting to Bookooda Help Desk...')}
                                        className="mt-1.5 px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-black rounded-lg transition-all"
                                    >
                                        Contact Support
                                    </button>
                                </div>

                                {/* Premium Tooltip */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 hidden group-hover:flex flex-col items-center w-72 pointer-events-none z-50 animate-fadeIn">
                                    <div className="bg-slate-900 text-white text-[10px] font-bold p-3.5 rounded-xl shadow-xl border border-slate-700/50 text-center leading-relaxed">
                                        Verified company information can only be modified by Bookooda Customer Support.
                                    </div>
                                    <div className="w-3 h-3 bg-slate-900 rotate-45 -mt-1.5" />
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Grouped Sections (Company Info, Owner Info, Security & Bank credentials) */}
                        <div className="lg:col-span-2 space-y-6">

                            {/* Card 1: Company Profile (Read-only + Support contacts editable) */}
                            <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm space-y-5">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-150 pb-2 flex items-center justify-between">
                                    <span className="flex items-center gap-1.5"><Building className="w-4 h-4 text-indigo-650" /> Company Profile Information</span>
                                    <span className="text-[9px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 flex items-center gap-1"><Lock className="w-3 h-3" /> SECP Verified Lock</span>
                                </h4>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Company ID */}
                                    <div className="flex flex-col gap-1 sm:col-span-2">
                                        <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider flex items-center gap-1"><Lock className="w-3 h-3 text-slate-400" /> Company ID</span>
                                        <div className="flex gap-2">
                                            <div className="flex-1 h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-mono font-bold bg-slate-100/70 text-slate-500 flex items-center select-none cursor-not-allowed">
                                                {companyId}
                                            </div>
                                            <button
                                                onClick={() => {
                                                    navigator.clipboard.writeText(companyId);
                                                    showToast('Company ID copied to clipboard!');
                                                }}
                                                className="px-3.5 h-10 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 active:scale-95"
                                            >
                                                Copy ID
                                            </button>
                                        </div>
                                    </div>

                                    {/* Company Name */}
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider flex items-center gap-1"><Lock className="w-3 h-3 text-slate-400" /> Company Name</span>
                                        <input
                                            type="text"
                                            value={verifyData.companyName}
                                            disabled
                                            readOnly
                                            className="h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-bold bg-slate-100/70 text-slate-500 cursor-not-allowed"
                                        />
                                    </div>

                                    {/* Google Maps / GMB link */}
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider flex items-center gap-1"><Lock className="w-3 h-3 text-slate-400" /> Google Maps / GMB Link</span>
                                        <input
                                            type="text"
                                            value={verifyData.googleProfile}
                                            disabled
                                            readOnly
                                            className="h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-bold bg-slate-100/70 text-indigo-500/80 cursor-not-allowed"
                                        />
                                    </div>

                                    {/* Company Address */}
                                    <div className="flex flex-col gap-1 sm:col-span-2">
                                        <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider flex items-center gap-1"><Lock className="w-3 h-3 text-slate-400" /> Registered Company Address</span>
                                        <textarea
                                            value={verifyData.address}
                                            disabled
                                            readOnly
                                            rows="2"
                                            className="p-3.5 border border-slate-200 rounded-xl text-xs font-bold bg-slate-100/70 text-slate-500 cursor-not-allowed resize-none"
                                        />
                                    </div>

                                    {/* City & Country */}
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider flex items-center gap-1"><Lock className="w-3 h-3 text-slate-400" /> City</span>
                                        <input
                                            type="text"
                                            value={verifyData.city}
                                            disabled
                                            readOnly
                                            className="h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-bold bg-slate-100/70 text-slate-500 cursor-not-allowed"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider flex items-center gap-1"><Lock className="w-3 h-3 text-slate-400" /> Country</span>
                                        <input
                                            type="text"
                                            value={verifyData.country || 'Pakistan'}
                                            disabled
                                            readOnly
                                            className="h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-bold bg-slate-100/70 text-slate-500 cursor-not-allowed"
                                        />
                                    </div>

                                    {/* Website */}
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider flex items-center gap-1"><Lock className="w-3 h-3 text-slate-400" /> Website (if available)</span>
                                        <input
                                            type="text"
                                            value={verifyData.website || 'https://fastwheels.com'}
                                            disabled
                                            readOnly
                                            className="h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-bold bg-slate-100/70 text-slate-500 cursor-not-allowed"
                                        />
                                    </div>

                                    {/* Editable Contacts (Business Support Email & Phone Number) */}
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1">Support Email (Editable)</span>
                                        <input
                                            type="email"
                                            value={verifyData.officialEmail}
                                            onChange={(e) => setVerifyData(prev => ({ ...prev, officialEmail: e.target.value }))}
                                            className="h-10 px-3.5 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs font-bold outline-none bg-slate-50 focus:bg-white transition-all"
                                            required
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1 sm:col-span-2">
                                        <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1">Phone Number (Editable)</span>
                                        <input
                                            type="text"
                                            value={verifyData.contactPhone}
                                            onChange={(e) => setVerifyData(prev => ({ ...prev, contactPhone: e.target.value }))}
                                            className="h-10 px-3.5 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs font-bold outline-none bg-slate-50 focus:bg-white transition-all"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end pt-3">
                                    <button
                                        onClick={handleProfileSave}
                                        className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-500/10 active:scale-95"
                                    >
                                        Save Profile Changes
                                    </button>
                                </div>
                            </div>

                            {/* Card 2: Owner Information (Verified - Read-only) */}
                            <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm space-y-4">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-150 pb-2 flex items-center justify-between">
                                    <span className="flex items-center gap-1.5"><UserCircle className="w-4 h-4 text-indigo-650" /> Owner Information</span>
                                    <span className="text-[9px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 flex items-center gap-1"><Lock className="w-3 h-3" /> SECP Verified Lock</span>
                                </h4>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider flex items-center gap-1"><Lock className="w-3 h-3 text-slate-400" /> Owner Full Name</span>
                                        <input
                                            type="text"
                                            value={verifyData.ownerName || 'Kamran Malik'}
                                            disabled
                                            readOnly
                                            className="h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-bold bg-slate-100/70 text-slate-500 cursor-not-allowed"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider flex items-center gap-1"><Lock className="w-3 h-3 text-slate-400" /> Owner Email</span>
                                        <input
                                            type="text"
                                            value={verifyData.ownerEmail || 'kamran.malik@fastwheels.com'}
                                            disabled
                                            readOnly
                                            className="h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-bold bg-slate-100/70 text-slate-500 cursor-not-allowed"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider flex items-center gap-1"><Lock className="w-3 h-3 text-slate-400" /> Owner Phone</span>
                                        <input
                                            type="text"
                                            value={verifyData.ownerPhone || '+92 300 9876543'}
                                            disabled
                                            readOnly
                                            className="h-10 px-3.5 border border-slate-200 rounded-xl text-xs font-bold bg-slate-100/70 text-slate-500 cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Card 3: Banking Payout & Administrative Password (Editable) */}
                            <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm space-y-6">
                                {/* Payout & Banking Preferences */}
                                <form onSubmit={(e) => handleSettingsSave(e, 'Payout details')} className="space-y-4">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-150 pb-2 flex items-center gap-1.5">
                                        <Wallet className="w-4 h-4 text-indigo-650" /> Payout & Banking Credentials (Editable)
                                    </h4>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Bank Name</label>
                                            <input
                                                type="text"
                                                value={settingsData.bankName}
                                                onChange={(e) => setSettingsData(prev => ({ ...prev, bankName: e.target.value }))}
                                                className="h-10 px-3.5 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs font-bold outline-none bg-slate-50 focus:bg-white transition-all"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Account Title</label>
                                            <input
                                                type="text"
                                                value={settingsData.accountTitle}
                                                onChange={(e) => setSettingsData(prev => ({ ...prev, accountTitle: e.target.value }))}
                                                className="h-10 px-3.5 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs font-bold outline-none bg-slate-50 focus:bg-white transition-all"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5 sm:col-span-2">
                                            <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">IBAN Number</label>
                                            <input
                                                type="text"
                                                value={settingsData.iban}
                                                onChange={(e) => setSettingsData(prev => ({ ...prev, iban: e.target.value }))}
                                                className="h-10 px-3.5 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs font-bold outline-none bg-slate-50 focus:bg-white transition-all"
                                            />
                                        </div>
                                    </div>
                                    <button type="submit" className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl transition-all cursor-pointer shadow-md active:scale-95">
                                        Save Banking Changes
                                    </button>
                                </form>

                                {/* Password Settings */}
                                <form onSubmit={(e) => handleSettingsSave(e, 'Password settings')} className="space-y-4 pt-4 border-t border-slate-100">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2 flex items-center gap-1.5">
                                        <Lock className="w-4 h-4 text-indigo-650" /> Change Administrative Password (Editable)
                                    </h4>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Old Password</label>
                                            <input
                                                type="password"
                                                placeholder="••••••••"
                                                className="h-10 px-3.5 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs outline-none bg-slate-50 focus:bg-white transition-all"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">New Password</label>
                                            <input
                                                type="password"
                                                placeholder="••••••••"
                                                className="h-10 px-3.5 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs outline-none bg-slate-50 focus:bg-white transition-all"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Confirm Password</label>
                                            <input
                                                type="password"
                                                placeholder="••••••••"
                                                className="h-10 px-3.5 border border-slate-200 focus:border-indigo-500 rounded-xl text-xs outline-none bg-slate-50 focus:bg-white transition-all"
                                            />
                                        </div>
                                    </div>
                                    <button type="submit" className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl transition-all cursor-pointer shadow-md active:scale-95">
                                        Change Password
                                    </button>
                                </form>

                                {/* Notifications checklist */}
                                <div className="space-y-4 pt-4 border-t border-slate-100">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2">Operational Alerts & Notification Preferences (Editable)</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {[
                                            { label: 'Receive Daily Payout Reports', checked: settingsData.notificationsEmail, key: 'notificationsEmail' },
                                            { label: 'Receive WhatsApp Booking Pings', checked: settingsData.notificationsWhatsapp, key: 'notificationsWhatsapp' },
                                            { label: 'Push Alarm Operational Alerts', checked: settingsData.notificationsBookings, key: 'notificationsBookings' }
                                        ].map((pref, i) => (
                                            <div key={i} className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl bg-slate-50/50">
                                                <input
                                                    type="checkbox"
                                                    id={pref.key}
                                                    checked={pref.checked}
                                                    onChange={(e) => setSettingsData(prev => ({ ...prev, [pref.key]: e.target.checked }))}
                                                    className="w-4.5 h-4.5 text-indigo-650 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                                                />
                                                <label htmlFor={pref.key} className="text-xs text-slate-600 font-bold cursor-pointer select-none leading-tight">{pref.label}</label>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                {/* 11. REVIEWS TAB */}
                {activeTab === 'reviews' && (() => {
                    const avgRating = reviews.length > 0
                        ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
                        : '0.0';
                    const starCounts = [5, 4, 3, 2, 1].map(s => ({
                        star: s,
                        count: reviews.filter(r => r.rating === s).length
                    }));
                    const filtered = reviewFilter === 'all'
                        ? reviews
                        : reviewFilter === 'replied'
                        ? reviews.filter(r => r.reply)
                        : reviewFilter === 'unreplied'
                        ? reviews.filter(r => !r.reply)
                        : reviews.filter(r => r.rating === parseInt(reviewFilter));

                    const StarRow = ({ n, filled, size = 'w-4 h-4' }) => (
                        <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map(i => (
                                <Star key={i} className={`${size} ${
                                    i <= n ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'
                                }`} />
                            ))}
                        </div>
                    );

                    return (
                        <div className="space-y-5 animate-fadeIn text-left">

                            {/* Rating Summary Header */}
                            <div className="bg-white border border-slate-200/50 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row gap-6">
                                {/* Big Score */}
                                <div className="flex flex-col items-center justify-center gap-2 shrink-0 pr-6 md:border-r border-slate-100">
                                    <span className="text-6xl font-black text-slate-900 tracking-tight leading-none">{avgRating}</span>
                                    <StarRow n={Math.round(parseFloat(avgRating))} size="w-5 h-5" />
                                    <span className="text-[11px] font-semibold text-slate-400">{reviews.length} total reviews</span>
                                </div>

                                {/* Star breakdown bars */}
                                <div className="flex-1 flex flex-col justify-center gap-2">
                                    {starCounts.map(({ star, count }) => {
                                        const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                                        return (
                                            <div key={star} className="flex items-center gap-3">
                                                <div className="flex items-center gap-1 w-16 shrink-0">
                                                    <span className="text-[11px] font-black text-slate-600">{star}</span>
                                                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                                </div>
                                                <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                                                    <div
                                                        className="h-2 rounded-full transition-all duration-700"
                                                        style={{
                                                            width: `${pct}%`,
                                                            backgroundColor: star >= 4 ? '#f59e0b' : star === 3 ? '#94a3b8' : '#ef4444'
                                                        }}
                                                    />
                                                </div>
                                                <span className="text-[10px] font-black text-slate-500 w-8 text-right shrink-0">{count}</span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Quick KPIs */}
                                <div className="flex md:flex-col gap-4 md:gap-2 md:pl-6 md:border-l border-slate-100 shrink-0">
                                    {[
                                        { label: 'Replied', val: reviews.filter(r => r.reply).length, color: 'text-emerald-600' },
                                        { label: 'Pending', val: reviews.filter(r => !r.reply).length, color: 'text-amber-600' },
                                        { label: '5-Star', val: reviews.filter(r => r.rating === 5).length, color: 'text-indigo-600' }
                                    ].map(kpi => (
                                        <div key={kpi.label} className="text-center">
                                            <div className={`text-xl font-black ${kpi.color}`}>{kpi.val}</div>
                                            <div className="text-[10px] font-semibold text-slate-400">{kpi.label}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Filter bar */}
                            <div className="bg-white border border-slate-200/50 rounded-2xl p-3 shadow-sm flex flex-wrap items-center gap-2">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-1">Filter:</span>
                                {[
                                    { key: 'all', label: 'All Reviews' },
                                    { key: 'unreplied', label: '⏳ Needs Reply' },
                                    { key: 'replied', label: '✅ Replied' },
                                    { key: '5', label: '⭐⭐⭐⭐⭐ 5 Star' },
                                    { key: '4', label: '⭐⭐⭐⭐ 4 Star' },
                                    { key: '3', label: '⭐⭐⭐ 3 Star' },
                                    { key: '2', label: '⭐⭐ 2 Star' },
                                    { key: '1', label: '⭐ 1 Star' }
                                ].map(f => (
                                    <button
                                        key={f.key}
                                        onClick={() => setReviewFilter(f.key)}
                                        className={`px-3 py-1.5 rounded-xl text-[10px] font-black transition-all cursor-pointer ${
                                            reviewFilter === f.key
                                                ? 'bg-indigo-600 text-white shadow-sm'
                                                : 'bg-slate-50 border border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600'
                                        }`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                                <span className="ml-auto text-[10px] font-semibold text-slate-400">{filtered.length} review{filtered.length !== 1 ? 's' : ''}</span>
                            </div>

                            {/* Reviews List */}
                            <div className="space-y-4">
                                {filtered.length === 0 ? (
                                    <div className="bg-white border border-slate-200/50 rounded-2xl p-12 shadow-sm flex flex-col items-center gap-3 text-center">
                                        <Star className="w-10 h-10 text-slate-200" />
                                        <h4 className="text-sm font-black text-slate-600">No reviews found</h4>
                                        <p className="text-xs font-semibold text-slate-400">Try a different filter or wait for customers to leave reviews after their trips.</p>
                                    </div>
                                ) : filtered.map(rev => {
                                    const isExpanded = expandedReview === rev.id;
                                    const starColor = rev.rating >= 4 ? 'text-amber-400' : rev.rating === 3 ? 'text-slate-400' : 'text-red-400';
                                    const ratingLabel = rev.rating === 5 ? 'Excellent' : rev.rating === 4 ? 'Good' : rev.rating === 3 ? 'Average' : rev.rating === 2 ? 'Poor' : 'Very Poor';
                                    const ratingBg = rev.rating >= 4 ? 'bg-amber-50 border-amber-100 text-amber-700' : rev.rating === 3 ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-rose-50 border-rose-100 text-rose-600';

                                    return (
                                        <div key={rev.id} className="bg-white border border-slate-200/50 rounded-2xl shadow-sm overflow-hidden transition-all hover:shadow-md">
                                            {/* Review Header */}
                                            <div className="p-5 flex flex-col sm:flex-row sm:items-start gap-4">
                                                {/* Avatar */}
                                                <div className="relative shrink-0">
                                                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-100 to-indigo-200 text-indigo-700 flex items-center justify-center font-black text-sm">
                                                        {rev.avatarText}
                                                    </div>
                                                    {rev.rating === 5 && (
                                                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center text-[8px]">⭐</span>
                                                    )}
                                                </div>

                                                {/* Main content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                                        <div>
                                                            <h4 className="text-sm font-black text-slate-800 leading-none">{rev.customerName}</h4>
                                                            <div className="flex items-center gap-2 mt-1.5">
                                                                <StarRow n={rev.rating} size="w-3.5 h-3.5" />
                                                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${ratingBg}`}>{ratingLabel}</span>
                                                            </div>
                                                        </div>
                                                        <div className="text-right shrink-0">
                                                            <span className="text-[10px] font-semibold text-slate-400 block">{rev.date}</span>
                                                            <span className="text-[9px] font-bold text-indigo-600 block mt-0.5 font-mono">{rev.bookingId}</span>
                                                        </div>
                                                    </div>

                                                    {/* Car reference */}
                                                    <div className="flex items-center gap-1.5 mt-2 mb-3">
                                                        <Car className="w-3 h-3 text-slate-400" />
                                                        <span className="text-[10px] font-bold text-slate-500">{rev.carName}</span>
                                                    </div>

                                                    {/* Review text */}
                                                    <p className="text-xs font-medium text-slate-600 leading-relaxed">{rev.review}</p>

                                                    {/* Actions row */}
                                                    <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-50">
                                                        <button
                                                            onClick={() => handleLikeReview(rev.id)}
                                                            className={`flex items-center gap-1 text-[10px] font-black transition-all cursor-pointer ${
                                                                rev.liked ? 'text-indigo-600' : 'text-slate-400 hover:text-indigo-500'
                                                            }`}
                                                        >
                                                            <ThumbsUp className="w-3.5 h-3.5" /> {rev.liked ? 'Liked' : 'Like'}
                                                        </button>
                                                        <button
                                                            onClick={() => setExpandedReview(isExpanded ? null : rev.id)}
                                                            className={`flex items-center gap-1 text-[10px] font-black transition-all cursor-pointer ${
                                                                isExpanded ? 'text-indigo-600' : 'text-slate-400 hover:text-indigo-500'
                                                            }`}
                                                        >
                                                            <MessageCircle className="w-3.5 h-3.5" /> {rev.reply ? 'Edit Reply' : 'Reply'}
                                                        </button>
                                                        <button
                                                            onClick={() => handleFlagReview(rev.id)}
                                                            className={`flex items-center gap-1 text-[10px] font-black transition-all cursor-pointer ml-auto ${
                                                                rev.reported ? 'text-rose-500' : 'text-slate-300 hover:text-rose-400'
                                                            }`}
                                                            title="Flag for moderation"
                                                        >
                                                            <Flag className="w-3.5 h-3.5" /> {rev.reported ? 'Flagged' : 'Flag'}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Existing reply */}
                                            {rev.reply && !isExpanded && (
                                                <div className="mx-5 mb-4 bg-indigo-50 border border-indigo-100 rounded-xl p-3.5 flex gap-3">
                                                    <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-[10px] font-black shrink-0">You</div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-[9px] font-black text-indigo-600 uppercase tracking-wider">Your Reply</span>
                                                            <button onClick={() => handleDeleteReply(rev.id)} className="text-[9px] text-rose-400 hover:text-rose-600 font-black cursor-pointer">Remove</button>
                                                        </div>
                                                        <p className="text-xs font-medium text-indigo-900 mt-1 leading-relaxed">{rev.reply}</p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* No reply badge */}
                                            {!rev.reply && !isExpanded && (
                                                <div className="mx-5 mb-4">
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-xl text-[10px] font-black text-amber-700">
                                                        <Clock className="w-3 h-3" /> Awaiting your reply
                                                    </span>
                                                </div>
                                            )}

                                            {/* Reply Composer */}
                                            {isExpanded && (
                                                <div className="border-t border-slate-100 p-5 bg-slate-50/60">
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <MessageCircle className="w-4 h-4 text-indigo-600" />
                                                        <span className="text-xs font-black text-slate-700">Write Your Reply</span>
                                                        {rev.reply && <span className="text-[9px] font-bold text-slate-400">(editing existing reply)</span>}
                                                    </div>
                                                    <textarea
                                                        value={reviewReplyInputs[rev.id] ?? rev.reply}
                                                        onChange={e => setReviewReplyInputs(prev => ({ ...prev, [rev.id]: e.target.value }))}
                                                        placeholder={`Write a professional response to ${rev.customerName}'s review...`}
                                                        rows={4}
                                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none bg-white focus:border-indigo-500 resize-none transition-all placeholder-slate-300 leading-relaxed"
                                                    />
                                                    <div className="flex items-center justify-between mt-3">
                                                        <span className="text-[10px] font-semibold text-slate-400">
                                                            {(reviewReplyInputs[rev.id] ?? rev.reply ?? '').length} / 500 characters
                                                        </span>
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => setExpandedReview(null)}
                                                                className="px-4 h-9 border border-slate-200 text-slate-500 rounded-xl text-xs font-bold hover:bg-slate-100 transition-all cursor-pointer"
                                                            >
                                                                Cancel
                                                            </button>
                                                            {rev.reply && (
                                                                <button
                                                                    onClick={() => { handleDeleteReply(rev.id); setExpandedReview(null); }}
                                                                    className="px-4 h-9 border border-rose-200 text-rose-500 rounded-xl text-xs font-bold hover:bg-rose-50 transition-all cursor-pointer"
                                                                >
                                                                    Delete Reply
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => { handleSubmitReply(rev.id); setExpandedReview(null); }}
                                                                disabled={!(reviewReplyInputs[rev.id]?.trim())}
                                                                className="px-5 h-9 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-black shadow-md shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
                                                            >
                                                                <Send className="w-3.5 h-3.5" /> Post Reply
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                        </div>
                    );
                })()}

            </div>

        </div>
    );
};

export default CarRentalDashboard;
