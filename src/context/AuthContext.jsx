import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { userApi } from '../api/userApi';
import { listFiles, prepareFile } from '../utils/prepareFile';

const AuthContext = createContext(null);

// Sends the files one by one. Returns the names of those that did not arrive.
const sendFiles = async (files) => {
    const failed = [];
    for (const file of files) {
        let sent = false;
        for (let attempt = 0; attempt < 3 && !sent; attempt += 1) {
            sent = await userApi.addDocument(file).then(() => true, () => false);
        }
        if (!sent) failed.push(file.kind);
    }
    return failed;
};

const failedText = (failed) => (failed.length
    ? `Your details are saved, but these files did not arrive: ${failed.join(', ')}. Please contact Bookooda support to send them.`
    : '');

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [requests, setRequests] = useState([]);
    const [allUsers, setAllUsers] = useState([]);

    // The server knows who is logged in. Older versions kept accounts in this browser: remove them.
    useEffect(() => {
        ['bookooda_user', 'bookooda_token', 'bookooda_verifications', 'bookooda_registered_users'].forEach((key) => localStorage.removeItem(key));
        userApi.me().then(setUser, () => setUser(null)).finally(() => setIsLoading(false));
    }, []);

    const isAdmin = user?.role === 'admin';
    const loadAdminData = useCallback(async () => {
        const [applications, users] = await Promise.all([userApi.listApplications(), userApi.listUsers()]);
        setRequests(applications);
        setAllUsers(users);
    }, []);
    useEffect(() => {
        if (!isAdmin) return undefined;
        const load = () => loadAdminData().catch(() => {});
        load();
        const timer = setInterval(load, 60000);
        return () => clearInterval(timer);
    }, [isAdmin, loadAdminData]);

    const login = async (email, password) => {
        try {
            const account = await userApi.login(email, password);
            setUser(account);
            return { success: true, role: account.role, verificationStatus: account.verificationStatus };
        } catch (err) {
            return { success: false, message: err.message };
        }
    };

    // form: { fullName, email, phoneNumber, city, password, role, pin, listing, details, files }
    // files: { 'Name shown to the admin': File or list of files }
    const register = async (form) => {
        try {
            // Unusable files are found before the account is made, so the person can still change them
            const files = await Promise.all(listFiles(form.files || {}).map(prepareFile));
            await userApi.register({
                full_name: form.fullName,
                email: form.email,
                phone: form.phoneNumber,
                city: form.city,
                password: form.password,
                role: form.role || 'customer',
                pin: form.pin,
                listing: form.listing,
                details: form.details,
            });
            const failed = await sendFiles(files);
            const account = await userApi.me();
            setUser(account);
            if (failed.length) window.alert(failedText(failed));
            return { success: true, id: account.id, role: account.role, email: account.email, verificationStatus: account.verificationStatus };
        } catch (err) {
            return { success: false, message: err.message };
        }
    };

    const submitVerification = async (details, chosenFiles = {}) => {
        try {
            const files = await Promise.all(listFiles(chosenFiles).map(prepareFile));
            await userApi.submitApplication(details);
            const failed = await sendFiles(files);
            setUser(await userApi.me());
            if (failed.length) window.alert(failedText(failed));
            return { success: true };
        } catch (err) {
            return { success: false, message: err.message };
        }
    };

    const updateVerificationStatus = async (id, status, notes = '') => {
        try {
            await userApi.reviewApplication(id, status, notes);
            setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status, adminNotes: notes } : r)));
            loadAdminData().catch(() => {});
            return { success: true };
        } catch (err) {
            return { success: false, message: err.message };
        }
    };

    const logout = () => {
        userApi.logout().catch(() => {});
        setUser(null);
        setRequests([]);
        setAllUsers([]);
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
                getMyVerification: () => user?.verification || null,
                getVerificationRequests: () => requests,
                updateVerificationStatus,
                getAllUsers: () => allUsers,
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
