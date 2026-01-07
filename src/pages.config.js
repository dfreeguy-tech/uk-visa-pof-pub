import AdminDashboard from './pages/AdminDashboard';
import Home from './pages/Home';
import MyRequests from './pages/MyRequests';
import NewRequest from './pages/NewRequest';
import RequestDetails from './pages/RequestDetails';
import Settings from './pages/Settings';
import PrivacyPolicy from './pages/PrivacyPolicy';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminDashboard": AdminDashboard,
    "Home": Home,
    "MyRequests": MyRequests,
    "NewRequest": NewRequest,
    "RequestDetails": RequestDetails,
    "Settings": Settings,
    "PrivacyPolicy": PrivacyPolicy,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};