import React from 'react';
import { Route, Routes } from 'react-router-dom';
import HomeOne from './pages/HomeOne';
import ComingSoon from './pages/ComingSoon';
import EventDetails from './pages/EventDetails';
import CauseList from './pages/CauseList';
import CauseDetails from './pages/CauseDetails';
import BlogDetails from './pages/BlogDetails';
import NotFound from './pages/NotFound';
import VolunteerPage from './pages/VolunteerPage';
import Donation from './pages/Donation';
import Account from './pages/Account';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import CheckOut from './pages/CheckOut';
import ContactUs from './pages/Contact';
import WhatWeDo from './pages/WhatWeDo';
import ProgramSITC from './pages/ProgramSITC';
import ProgramTAABAN from './pages/ProgramTAABAN';
import ProgramStayInAfghanistan from './pages/ProgramStayInAfghanistan';
import Resources from './pages/Resources';
import Jobs from './pages/Jobs';
import TermsOfUse from './pages/TermsOfUse';
import PrivacyPolicy from './pages/PrivacyPolicy';
import CookiesSettingsPage from './pages/CookiesSettings';
import EthicsCompliance from './pages/EthicsCompliance';
import ComplaintsFeedback from './pages/ComplaintsFeedback';
import NewsEvents from './pages/NewsEvents';
import ReportsPublications from './pages/ReportsPublications';
import AnnualReports from './pages/AnnualReports';
import SuccessStories from './pages/SuccessStories';
import CaseStudies from './pages/CaseStudies';
import RFQRFP from './pages/RFQRFP';
import Policies from './pages/Policies';

const Routers = () => {
    return (
        <>
            <Routes>
                <Route path='/' element={<HomeOne />}></Route>
                <Route path='/about' element={<ComingSoon />}></Route>
                <Route path='/what-we-do' element={<WhatWeDo />}></Route>
                <Route path='/programs/sitc' element={<ProgramSITC />}></Route>
                <Route path='/programs/taaban' element={<ProgramTAABAN />}></Route>
                <Route path='/programs/stay-in-afghanistan' element={<ProgramStayInAfghanistan />}></Route>
                <Route path='/resources' element={<Resources />}></Route>
                <Route path='/resources/news-events' element={<NewsEvents />}></Route>
                <Route path='/resources/reports' element={<ReportsPublications />}></Route>
                <Route path='/resources/annual-reports' element={<AnnualReports />}></Route>
                <Route path='/resources/success-stories' element={<SuccessStories />}></Route>
                <Route path='/resources/case-studies' element={<CaseStudies />}></Route>
                <Route path='/resources/rfq-rfp' element={<RFQRFP />}></Route>
                <Route path='/resources/policies' element={<Policies />}></Route>
                <Route path='/resources/jobs' element={<Jobs />}></Route>
                <Route path='/terms-of-use' element={<TermsOfUse />}></Route>
                <Route path='/privacy-policy' element={<PrivacyPolicy />}></Route>
                <Route path='/cookies-settings' element={<CookiesSettingsPage />}></Route>
                <Route path='/ethics-compliance' element={<EthicsCompliance />}></Route>
                <Route path='/complaints-feedback' element={<ComplaintsFeedback />}></Route>
                <Route path='/event-details' element={<EventDetails />}></Route>
                <Route path='/cause-list' element={<CauseList />}></Route>
                <Route path='/cause-details' element={<CauseDetails />}></Route>
                <Route path='/blog-details' element={<BlogDetails />}></Route>
                <Route path='/volunteer' element={<VolunteerPage />}></Route>
                <Route path='/donation' element={<Donation />}></Route>
                <Route path='/account' element={<Account />}></Route>
                <Route path='/shop' element={<Shop />}></Route>
                <Route path='/product-details' element={<ProductDetails />}></Route>
                <Route path='/cart' element={<Cart />}></Route>
                <Route path='/check-out' element={<CheckOut />}></Route>
                <Route path='/contact' element={<ContactUs />}></Route>
                
                <Route path='*' element={<NotFound />}></Route>
            </Routes>
        </>
    );
};

export default Routers;