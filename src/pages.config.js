import AdminDashboard from './pages/AdminDashboard';
import Home from './pages/Home';
import MyRequests from './pages/MyRequests';
import RequestDetails from './pages/RequestDetails';
import Settings from './pages/Settings';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminDashboard": AdminDashboard,
    "Home": Home,
    "MyRequests": MyRequests,
    "RequestDetails": RequestDetails,
    "Settings": Settings,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};