import AdminDashboard from './pages/AdminDashboard';
import MyRequests from './pages/MyRequests';
import RequestDetails from './pages/RequestDetails';
import Settings from './pages/Settings';
import Home from './pages/Home';
import NewRequest from './pages/NewRequest';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminDashboard": AdminDashboard,
    "MyRequests": MyRequests,
    "RequestDetails": RequestDetails,
    "Settings": Settings,
    "Home": Home,
    "NewRequest": NewRequest,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};