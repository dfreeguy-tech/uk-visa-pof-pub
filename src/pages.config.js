import AdminDashboard from './pages/AdminDashboard';
import Home from './pages/Home';
import MyRequests from './pages/MyRequests';
import NewRequest from './pages/NewRequest';
import PrivacyPolicy from './pages/PrivacyPolicy';
import RequestDetails from './pages/RequestDetails';
import Settings from './pages/Settings';
import POFHome from './pages/POFHome';
import VisaApplication from './pages/VisaApplication';
import Consultation from './pages/Consultation';
import AdminConsultations from './pages/AdminConsultations';
import AdminTimeSlots from './pages/AdminTimeSlots';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminDashboard": AdminDashboard,
    "Home": Home,
    "MyRequests": MyRequests,
    "NewRequest": NewRequest,
    "PrivacyPolicy": PrivacyPolicy,
    "RequestDetails": RequestDetails,
    "Settings": Settings,
    "POFHome": POFHome,
    "VisaApplication": VisaApplication,
    "Consultation": Consultation,
    "AdminConsultations": AdminConsultations,
    "AdminTimeSlots": AdminTimeSlots,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};