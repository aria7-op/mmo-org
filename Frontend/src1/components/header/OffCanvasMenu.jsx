import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { HashLink as Link } from 'react-router-hash-link';
import { IMAGE_BASE_URL } from '../../config/api.config';

const OffCanvasMenu = () => {

    const [iconToggle1, setIconToggle1] = useState(true)
    const [iconToggle2, setIconToggle2] = useState(true)
    const [iconToggle4, setIconToggle4] = useState(true)
    const [iconToggle5, setIconToggle5] = useState(true)
    const [iconToggle6, setIconToggle6] = useState(true)
    const [iconToggle7, setIconToggle7] = useState(true)

    const location = useLocation();

    return (
        <>
            <Link className="offcanvas-btn" type="button" data-bs-toggle="offcanvas" data-bs-target="#offcanvasRight" aria-controls="offcanvasRight"><i className="fa-solid fa-bars"></i></Link>

            <div className="offcanvas offcanvas-end" tabIndex="-1" id="offcanvasRight" aria-labelledby="offcanvasRightLabel">
                <div className="offcanvas-header">
                    <Link to="/#"><img src={`${IMAGE_BASE_URL}/logo/logo.png`} alt="logo" /></Link>
                    <button type="button" className='offcanvasClose' data-bs-dismiss="offcanvas" aria-label="Close"><i className="fa-solid fa-xmark"></i></button>
                </div>
                <div className="offcanvas-body">
                    <nav className="navbar">
                        <div className="container-fluid">
                            <div className="collapse navbar-collapse show" id="navbarSupportedContent">
                                <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                                    <li className="nav-item dropdown">
                                        <Link className="nav-link dropdown-toggle" aria-current="page" to="#" data-bs-toggle="dropdown" aria-expanded="false" onClick={() => setIconToggle1(!iconToggle1)}>
                                            Home
                                            {iconToggle1 ? <i className="fa-solid fa-plus"></i> : <i className="fa-solid fa-minus"></i>}
                                        </Link>
                                        <ul className="dropdown-menu">
                                            <li>
                                                <Link className={location.pathname === '/' ? 'dropdown-item active' : 'dropdown-item'} to="/#">Home Version 1</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/home-2' ? 'dropdown-item active' : 'dropdown-item'} to="/home-2#">Home Version 2</Link>
                                            </li>
                                        </ul>
                                    </li>
                                    <li className="nav-item">
                                        <Link className={location.pathname === '/about' ? 'nav-link active' : 'nav-link'} to="/about#">About</Link>
                                    </li>
                                    <li className="nav-item dropdown">
                                        <Link className="nav-link dropdown-toggle" to="/event-sidebar#" role="button" data-bs-toggle="dropdown" aria-expanded="false" onClick={() => setIconToggle2(!iconToggle2)}>
                                            Event
                                            {iconToggle2 ? <i className="fa-solid fa-plus"></i> : <i className="fa-solid fa-minus"> </i>}
                                        </Link>
                                        <ul className="dropdown-menu">
                                            <li>
                                                <Link className={location.pathname === '/event-sidebar' ? 'dropdown-item active' : 'dropdown-item'} to="/event-sidebar#">Event</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/event-full' ? 'dropdown-item active' : 'dropdown-item'} to="/event-full#">Event Full</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/event-details' ? 'dropdown-item active' : 'dropdown-item'} to="/event-details#">Event Details</Link>
                                            </li>
                                        </ul>
                                    </li>
                                    <li className="nav-item dropdown">
                                        <Link className="nav-link dropdown-toggle" to="/cause-list#" role="button" data-bs-toggle="dropdown" aria-expanded="false" onClick={() => setIconToggle4(!iconToggle4)}>
                                            Causes
                                            {iconToggle4 ? <i className="fa-solid fa-plus"></i> : <i className="fa-solid fa-minus"></i>}
                                        </Link>
                                        <ul className="dropdown-menu">
                                            <li>
                                                <Link className={location.pathname === '/cause-list' ? 'dropdown-item active' : 'dropdown-item'} to="/cause-list#">Cause List</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/cause-2' ? 'dropdown-item active' : 'dropdown-item'} to="/cause-2#">Cause 2 Column</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/cause-3' ? 'dropdown-item active' : 'dropdown-item'} to="/cause-3#">Cause 3 Column</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/cause-details' ? 'dropdown-item active' : 'dropdown-item'} to="/cause-details#">Cause Details</Link>
                                            </li>
                                        </ul>
                                    </li>
                                    <li className="nav-item dropdown">
                                        <Link className="nav-link dropdown-toggle" to="/gallery-full#" role="button" data-bs-toggle="dropdown" aria-expanded="false" onClick={() => setIconToggle5(!iconToggle5)}>
                                            Gallery
                                            {iconToggle5 ? <i className="fa-solid fa-plus"></i> : <i className="fa-solid fa-minus"></i>}
                                        </Link>
                                        <ul className="dropdown-menu">
                                            <li>
                                                <Link className={location.pathname === '/gallery-full' ? 'dropdown-item active' : 'dropdown-item'} to="/gallery-full#">Gallery Full</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/gallery3-column' ? 'dropdown-item active' : 'dropdown-item'} to="/gallery3-column#">Gallery 3 Column</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/gallery4-column' ? 'dropdown-item active' : 'dropdown-item'} to="/gallery4-column#">Gallery 4 Column</Link>
                                            </li>
                                        </ul>
                                    </li>
                                    <li className="nav-item dropdown">
                                        <Link className="nav-link dropdown-toggle" to="/blog-classic#" role="button" data-bs-toggle="dropdown" aria-expanded="false" onClick={() => setIconToggle5(!iconToggle5)}>
                                            Blog
                                            {iconToggle5 ? <i className="fa-solid fa-plus"></i> : <i className="fa-solid fa-minus"></i>}
                                        </Link>
                                        <ul className="dropdown-menu">
                                            <li>
                                                <Link className={location.pathname === '/blog-classic' ? 'dropdown-item active' : 'dropdown-item'} to="/blog-classic#">Blog Classic</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/blog-2' ? 'dropdown-item active' : 'dropdown-item'} to="/blog-2#">Blog 2 Column</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/blog-3' ? 'dropdown-item active' : 'dropdown-item'} to="/blog-3#">Blog 3 Column</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/blog-details' ? 'dropdown-item active' : 'dropdown-item'} to="/blog-details#">Blog Details</Link>
                                            </li>
                                        </ul>
                                    </li>
                                    <li className="nav-item dropdown">
                                        <Link className="nav-link dropdown-toggle" to="/404#" role="button" data-bs-toggle="dropdown" aria-expanded="false" onClick={() => setIconToggle6(!iconToggle6)}>
                                            Page
                                            {iconToggle6 ? <i className="fa-solid fa-plus"></i> : <i className="fa-solid fa-minus"></i>}
                                        </Link>
                                        <ul className="dropdown-menu">
                                            <li>
                                                <Link className={location.pathname === '/404' ? 'dropdown-item active' : 'dropdown-item'} to="/404#">404 Page</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/volunteer' ? 'dropdown-item active' : 'dropdown-item'} to="/volunteer#">Volunteer</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/donation' ? 'dropdown-item active' : 'dropdown-item'} to="/donation#">Donation Page</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/account' ? 'dropdown-item active' : 'dropdown-item'} to="/account#">Account Page</Link>
                                            </li>
                                        </ul>
                                    </li>
                                    <li className="nav-item dropdown">
                                        <Link className="nav-link dropdown-toggle" to="/shop#" role="button" data-bs-toggle="dropdown" aria-expanded="false" onClick={() => setIconToggle7(!iconToggle7)}>
                                            Shop
                                            {iconToggle7 ? <i className="fa-solid fa-plus"></i> : <i className="fa-solid fa-minus"></i>}
                                        </Link>
                                        <ul className="dropdown-menu">
                                            <li>
                                                <Link className={location.pathname === '/shop' ? 'dropdown-item active' : 'dropdown-item'} to="/shop#">Shop Page</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/product-details' ? 'dropdown-item active' : 'dropdown-item'} to="/product-details#">Product Details</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/cart' ? 'dropdown-item active' : 'dropdown-item'} to="/cart#">Cart Page</Link>
                                            </li>
                                            <li>
                                                <Link className={location.pathname === '/check-out' ? 'dropdown-item active' : 'dropdown-item'} to="/check-out#">check out</Link>
                                            </li>
                                        </ul>
                                    </li>
                                    <li className="nav-item">
                                        <Link className={location.pathname === '/contact' ? 'nav-link active' : 'nav-link'} to="/contact#">Contact</Link>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </nav>
                </div>
            </div>
        </>
    );
};

export default OffCanvasMenu;