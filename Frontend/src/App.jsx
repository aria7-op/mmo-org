import Routers from './Routers';
import { ToastContainer } from 'react-toastify';
import { Helmet } from 'react-helmet-async';
import { useEffect, useState } from 'react';
import PreLoader from './components/others/PreLoader';
import ScrollUpBtn from './components/others/ScrollUpBtn';
import CookieConsent from './components/legal/CookieConsent';

import 'react-toastify/dist/ReactToastify.css';
import 'react-modal-video/css/modal-video.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle';
import '@fortawesome/fontawesome-free/css/all.css';
import 'swiper/css/bundle';
import 'react-rangeslider/lib/index.css'
import 'photoswipe/dist/photoswipe.css'
import '../src/assets/css/progress-circle.css'
import '../src/assets/css/main.css'
import '../src/assets/css/responsive.css'

function App() {

  //  Preloader 
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false)
    }, 1500)
  }, [])

  return (
    <>
      {isLoading ? <PreLoader /> :
        <div>
          <Helmet>
            <link rel="shortcut icon" href="favicon.ico"></link>
          </Helmet>
          <Routers />
          <ToastContainer />
          <ScrollUpBtn />
          <CookieConsent />
        </div >
      }
    </>
  )
}

export default App
