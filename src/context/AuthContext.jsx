import { createContext, useContext, useState, useEffect } from 'react';
import { verificationRequests as mockVerificationRequests } from '../data/mockData';
import { userApi } from '../api/userApi';
import { agentApi } from '../api/agentApi';
import { adminApi } from '../api/adminApi';

const AuthContext = createContext(null);

// ── Helper: LocalStorage keys ──
const STORAGE_KEYS = {
    user: 'bookooda_user',
    // Legacy mock-backed verification submission flow (agent onboarding form,
    // src/Pages/auth/VerificationPage.jsx) — unrelated to admin_service, kept
    // as-is; agent_service has no endpoint yet for the rich per-category
    // verification form fields, so this stays local until that's built.
    verifications: 'bookooda_verifications',
    registeredUsers: 'bookooda_registered_users',
    // Local-only overlay for the ADMIN side, backed by real agent_service /
    // admin_service calls (see below). agent_service's state machine only
    // knows pending/verified/rejected/suspended (no "under_review"), and
    // admin_action_logs can't be queried by target_id, so "under review" flag
    // + last admin note are cached here after every live action so the admin
    // UI stays consistent while the actual status transition and audit trail
    // live in agent_service / admin_service.
    verificationOverlay: 'bookooda_verification_overlay',
};

const readOverlay = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.verificationOverlay) || '{}');
    } catch {
        return {};
    }
};
const writeOverlay = (overlay) => {
    localStorage.setItem(STORAGE_KEYS.verificationOverlay, JSON.stringify(overlay));
};

// agent_service only distinguishes agent_type: 'individual' | 'company'. It
// has no concept of hotel_provider / car_rental / trip_provider /
// umrah_provider — those richer categories used by the verification UI are
// not represented in the backend schema. We collapse company-type agents
// into 'travel_agency' as the closest live equivalent.
const bucketAgentRole = (agent) => (agent?.agent_type === 'individual' ? 'individual_agent' : 'travel_agency');

// backend VerificationStatus -> frontend display status
const mapAgentStatus = (agentId, backendStatus) => {
    const overlay = readOverlay();
    if (backendStatus === 'pending' && overlay[agentId]?.underReview) return 'under_review';
    if (backendStatus === 'verified') return 'approved';
    if (backendStatus === 'suspended') return 'rejected'; // closest existing badge
    return backendStatus; // 'pending' | 'rejected'
};

const agentToRequest = (agent, user) => {
    const overlay = readOverlay()[agent.id] || {};
    return {
        id: agent.id,
        userId: agent.user_id,
        email: user?.email || '—',
        name: user?.full_name || '—',
        role: bucketAgentRole(agent),
        phone: user?.phone || '',
        city: agent.city,
        submittedDate: (agent.created_at || '').split('T')[0],
        status: mapAgentStatus(agent.id, agent.verification_status),
        verificationData: {
            agentType: agent.agent_type,
            companyName: agent.company_name,
            businessRegistrationNumber: agent.business_registration_number,
            nationalIdNumber: agent.national_id_number,
            licenseNumber: agent.license_number,
            country: agent.country,
            address: agent.address,
        },
        // agent_service exposes no "list documents" endpoint (only POST-to-add),
        // so there is nothing live to render here yet.
        documents: [],
        adminNotes: overlay.notes || '',
        reviewedDate: overlay.reviewedDate || '',
    };
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Initialize verification requests in localStorage from mock data
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEYS.user);
        if (stored) {
            try {
                setUser(JSON.parse(stored));
            } catch {
                localStorage.removeItem(STORAGE_KEYS.user);
            }
        }

        // Seed verification data if not present or if source has more entries
        const storedVerifications = localStorage.getItem(STORAGE_KEYS.verifications);
        if (!storedVerifications || JSON.parse(storedVerifications).length < mockVerificationRequests.length) {
            localStorage.setItem(STORAGE_KEYS.verifications, JSON.stringify(mockVerificationRequests));
        }

        setIsLoading(false);
    }, []);

    const getToken = () => localStorage.getItem('bookooda_token');

    // ── Login (real backend) ──
    const login = async (email, password) => {
        try {
            // Backend accepts email OR phone as "identifier".
            const tokenRes = await userApi.login(email, password);
            if (!tokenRes.access_token) {
                return { success: false, message: tokenRes.error || 'Invalid email or password' };
            }

            localStorage.setItem('bookooda_token', tokenRes.access_token);
            localStorage.setItem('bookooda_refresh_token', tokenRes.refresh_token);
            const currentUser = await userApi.getCurrentUser(tokenRes.access_token);

            let verificationStatus = 'approved';
            if (currentUser.role === 'agent') {
                try {
                    const agent = await agentApi.getAgentByUserId(currentUser.id);
                    verificationStatus = agent ? mapAgentStatus(agent.id, agent.verification_status) : 'unverified';
                } catch {
                    verificationStatus = 'unverified';
                }
            }

            const userData = {
                email: currentUser.email,
                name: currentUser.full_name,
                role: currentUser.role,
                id: currentUser.id,
                phone: currentUser.phone || '',
                verificationStatus,
            };
            localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(userData));
            setUser(userData);
            return { success: true, role: userData.role, verificationStatus: userData.verificationStatus };
        } catch (err) {
            return { success: false, message: err.message || 'Login failed' };
        }
    };

    // ── Register (real backend) ──
    const register = async (formData) => {
        try {
            // Map agent sub-roles (individual_agent, agency, guide, etc.) to backend enum 'agent'
            let backendRole = formData.role || 'customer';
            if (backendRole !== 'customer' && backendRole !== 'admin') {
                backendRole = 'agent';
            }

            const tokenRes = await userApi.signup({
                full_name: formData.fullName,
                email: formData.email,
                phone: formData.phoneNumber || undefined,
                password: formData.password,
                role: backendRole,
            });

            localStorage.setItem('bookooda_token', tokenRes.access_token);
            localStorage.setItem('bookooda_refresh_token', tokenRes.refresh_token);
            const created = await userApi.getCurrentUser(tokenRes.access_token);

            const userData = {
                email: created.email,
                name: created.full_name,
                role: created.role,
                id: created.id,
                phone: created.phone || '',
                verificationStatus: created.role === 'customer' ? 'approved' : 'unverified',
            };

            localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(userData));
            setUser(userData);
            return {
                success: true,
                id: userData.id,
                role: userData.role,
                email: userData.email,
                verificationStatus: userData.verificationStatus,
            };
        } catch (err) {
            return { success: false, message: err.message || 'Registration failed' };
        }
    };

    // ── Submit Verification (legacy mock flow, unchanged — see STORAGE_KEYS note) ──
    const submitVerification = (verificationData, documents) => {
        if (!user) return { success: false };

        const verifications = JSON.parse(localStorage.getItem(STORAGE_KEYS.verifications) || '[]');

        const existingIndex = verifications.findIndex(v => v.email === user.email);
        const submission = {
            id: existingIndex >= 0 ? verifications[existingIndex].id : `VR-${String(verifications.length + 1).padStart(3, '0')}`,
            email: user.email,
            name: user.name,
            role: user.role,
            phone: user.phone,
            city: user.city,
            submittedDate: new Date().toISOString().split('T')[0],
            status: 'pending',
            verificationData,
            documents: documents || [],
            adminNotes: '',
        };

        if (existingIndex >= 0) {
            verifications[existingIndex] = submission;
        } else {
            verifications.push(submission);
        }

        localStorage.setItem(STORAGE_KEYS.verifications, JSON.stringify(verifications));

        const updatedUser = { ...user, verificationStatus: 'pending' };
        localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(updatedUser));
        setUser(updatedUser);

        const registered = JSON.parse(localStorage.getItem(STORAGE_KEYS.registeredUsers) || '[]');
        const userIndex = registered.findIndex(u => u.email === user.email);
        if (userIndex >= 0) {
            registered[userIndex].verificationStatus = 'pending';
            localStorage.setItem(STORAGE_KEYS.registeredUsers, JSON.stringify(registered));
        }

        return { success: true };
    };

    // ── Get Verification Data for current user (legacy mock flow) ──
    const getMyVerification = () => {
        if (!user) return null;
        const verifications = JSON.parse(localStorage.getItem(STORAGE_KEYS.verifications) || '[]');
        return verifications.find(v => v.email === user.email) || null;
    };

    // ── Admin: Get all verification requests — LIVE (agent_service + user_service) ──
    const getVerificationRequests = async () => {
        const [agents, users] = await Promise.all([
            agentApi.listAgents(),
            userApi.listUsers(getToken()),
        ]);
        const usersById = new Map(users.map(u => [u.id, u]));
        return agents.map(agent => agentToRequest(agent, usersById.get(agent.user_id)));
    };

    // ── Admin: Update verification status — LIVE transition + audit log ──
    // requestId here is the agent_service agent id (see agentToRequest above).
    const updateVerificationStatus = async (agentId, newStatus, notes = '') => {
        if (!user) return { success: false, message: 'Not authenticated' };
        const overlay = readOverlay();

        try {
            if (newStatus === 'under_review') {
                // No matching backend state — agent_service's transitions are
                // pending -> verified|rejected, verified -> suspended,
                // suspended -> verified|rejected, rejected -> pending. Recorded
                // as a local overlay + an audit-log entry so it's still tracked.
                overlay[agentId] = { ...overlay[agentId], underReview: true, notes: overlay[agentId]?.notes || '' };
                writeOverlay(overlay);
                await adminApi.createActionLog({
                    actorId: user.id,
                    action: 'other',
                    targetType: 'agent',
                    targetId: agentId,
                    notes: 'Marked under review (no matching agent_service state)',
                });
                return { success: true };
            }

            // frontend 'approved' -> backend 'verified'; 'rejected' passes through as-is.
            const backendStatus = newStatus === 'approved' ? 'verified' : newStatus;
            const agent = await agentApi.updateVerificationStatus(agentId, backendStatus);

            overlay[agentId] = { underReview: false, notes, reviewedDate: new Date().toISOString().split('T')[0] };
            writeOverlay(overlay);

            // AdminAction enum has no dedicated "reject_agent" value, so rejections
            // are logged as 'other' with the reason in notes.
            await adminApi.createActionLog({
                actorId: user.id,
                action: newStatus === 'approved' ? 'approve_agent' : 'other',
                targetType: 'agent',
                targetId: agentId,
                notes: newStatus === 'rejected' ? `Rejected: ${notes}` : notes,
            });

            // If the currently logged-in user's own agent profile changed, reflect it.
            if (user && agent.user_id === user.id) {
                const updatedUser = { ...user, verificationStatus: mapAgentStatus(agentId, agent.verification_status) };
                localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(updatedUser));
                setUser(updatedUser);
            }

            return { success: true };
        } catch (err) {
            return { success: false, message: err.message || 'Update failed' };
        }
    };

    // ── Admin: Get all users — LIVE (user_service + agent_service) ──
    const getAllUsers = async () => {
        const [users, agents] = await Promise.all([
            userApi.listUsers(getToken()),
            agentApi.listAgents(),
        ]);
        const agentsByUserId = new Map(agents.map(a => [a.user_id, a]));
        return users
            .filter(u => u.role !== 'admin')
            .map(u => {
                if (u.role === 'agent') {
                    const agent = agentsByUserId.get(u.id);
                    return {
                        email: u.email,
                        name: u.full_name,
                        role: agent ? bucketAgentRole(agent) : 'individual_agent',
                        verificationStatus: agent ? mapAgentStatus(agent.id, agent.verification_status) : 'unverified',
                        source: 'registered',
                    };
                }
                return {
                    email: u.email,
                    name: u.full_name,
                    role: 'customer',
                    verificationStatus: 'approved',
                    source: 'registered',
                };
            });
    };

    // ── Logout ──
    const logout = () => {
        const refreshToken = localStorage.getItem('bookooda_refresh_token');
        if (refreshToken) {
            userApi.logout(refreshToken).catch(() => {}); // best-effort revoke, ignore errors
        }
        localStorage.removeItem(STORAGE_KEYS.user);
        localStorage.removeItem('bookooda_token');
        localStorage.removeItem('bookooda_refresh_token');
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                role: user?.role || null,
                verificationStatus: user?.verificationStatus || null,
                isAuthenticated: !!user,
                isLoading,
                login,
                register,
                logout,
                submitVerification,
                getMyVerification,
                getVerificationRequests,
                updateVerificationStatus,
                getAllUsers,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};