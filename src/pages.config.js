import AdminConsultations from './pages/AdminConsultations';
import AdminDashboard from './pages/AdminDashboard';
import AdminMessages from './pages/AdminMessages';
import AdminTimeSlots from './pages/AdminTimeSlots';
import Consultation from './pages/Consultation';
import ConversationView from './pages/ConversationView';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Messages from './pages/Messages';
import MyRequests from './pages/MyRequests';
import NewRequest from './pages/NewRequest';
import POFHome from './pages/POFHome';
import PrivacyPolicy from './pages/PrivacyPolicy';
import RequestDetails from './pages/RequestDetails';
import Settings from './pages/Settings';
import TuitionPaymentConfirmation from './pages/TuitionPaymentConfirmation';
import TuitionPaymentService from './pages/TuitionPaymentService';
import VisaApplication from './pages/VisaApplication';
import AdminPayments from './pages/AdminPayments';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminConsultations": AdminConsultations,
    "AdminDashboard": AdminDashboard,
    "AdminMessages": AdminMessages,
    "AdminTimeSlots": AdminTimeSlots,
    "Consultation": Consultation,
    "ConversationView": ConversationView,
    "Dashboard": Dashboard,
    "Home": Home,
    "Messages": Messages,
    "MyRequests": MyRequests,
    "NewRequest": NewRequest,
    "POFHome": POFHome,
    "PrivacyPolicy": PrivacyPolicy,
    "RequestDetails": RequestDetails,
    "Settings": Settings,
    "TuitionPaymentConfirmation": TuitionPaymentConfirmation,
    "TuitionPaymentService": TuitionPaymentService,
    "VisaApplication": VisaApplication,
    "AdminPayments": AdminPayments,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};