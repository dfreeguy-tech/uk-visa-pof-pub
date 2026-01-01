import Home from './pages/Home';
import MyRequests from './pages/MyRequests';
import RequestDetails from './pages/RequestDetails';
import AdminDashboard from './pages/AdminDashboard';
import Settings from './pages/Settings';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "MyRequests": MyRequests,
    "RequestDetails": RequestDetails,
    "AdminDashboard": AdminDashboard,
    "Settings": Settings,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};