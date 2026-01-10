import AdminConsultations from './pages/AdminConsultations';
import AdminDashboard from './pages/AdminDashboard';
import AdminTimeSlots from './pages/AdminTimeSlots';
import Consultation from './pages/Consultation';
import Home from './pages/Home';
import MyRequests from './pages/MyRequests';
import NewRequest from './pages/NewRequest';
import POFHome from './pages/POFHome';
import PrivacyPolicy from './pages/PrivacyPolicy';
import RequestDetails from './pages/RequestDetails';
import Settings from './pages/Settings';
import TuitionPaymentService from './pages/TuitionPaymentService';
import VisaApplication from './pages/VisaApplication';
import Dashboard from './pages/Dashboard';
import Messages from './pages/Messages';
import ConversationView from './pages/ConversationView';
import AdminMessages from './pages/AdminMessages';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminConsultations": AdminConsultations,
    "AdminDashboard": AdminDashboard,
    "AdminTimeSlots": AdminTimeSlots,
    "Consultation": Consultation,
    "Home": Home,
    "MyRequests": MyRequests,
    "NewRequest": NewRequest,
    "POFHome": POFHome,
    "PrivacyPolicy": PrivacyPolicy,
    "RequestDetails": RequestDetails,
    "Settings": Settings,
    "TuitionPaymentService": TuitionPaymentService,
    "VisaApplication": VisaApplication,
    "Dashboard": Dashboard,
    "Messages": Messages,
    "ConversationView": ConversationView,
    "AdminMessages": AdminMessages,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};