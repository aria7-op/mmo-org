import React from 'react';
import { HashLink as Link } from 'react-router-hash-link';

const SocialShare = () => {
    return (
        <>
            <ul>
                <li><Link to="https://wa.me/93779752121" target='_blank' title="WhatsApp Business"><i className="fab fa-whatsapp"></i></Link></li>
                <li><Link to="https://m.me/MissionMindOrg" target='_blank' title="Facebook Messenger"><i className="fab fa-facebook-messenger"></i></Link></li>
                <li><Link to="http://facebook.com" target='_blank' ><i className="fab fa-facebook-f"></i></Link></li>
                <li><Link to="http://twitter.com" target='_blank' ><i className="fab fa-twitter"></i></Link></li>
                <li> <Link to="https://www.instagram.com/" target='_blank' ><i className="fab fa-instagram"></i></Link></li>
            </ul>
        </>
    );
};

export default SocialShare;