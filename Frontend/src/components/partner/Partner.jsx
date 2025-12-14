import React from 'react';
import PartnerV1Data from '../../jsonData/PartnerV1Data.json';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Keyboard, Autoplay } from 'swiper/modules';

const Partner = () => {
    return (
        <>
            <div className="all-patner-sec">
                <div className="container">
                    <div className="row">
                        <div className="all-patner">
                            <Swiper
                                modules={[Keyboard, Autoplay]}
                                spaceBetween={10}
                                slidesPerView={4}
                                autoplay={{
                                    delay: 2500,
                                    stopOnLastSlide: false,
                                    disableOnInteraction: false,
                                }}
                                loop={true}
                                keyboard={{
                                    enabled: true,
                                }}
                                breakpoints={{
                                    220: {
                                        slidesPerView: 1,
                                        spaceBetween: 20,
                                    },
                                    480: {
                                        slidesPerView: 2,
                                        spaceBetween: 20,
                                    },
                                    768: {
                                        slidesPerView: 3,
                                        spaceBetween: 20,
                                    },
                                    992: {
                                        slidesPerView: 4,
                                        spaceBetween: 20,
                                    }
                                }}
                            >
                                {PartnerV1Data.map(partner =>
                                    <SwiperSlide key={partner.id}>
                                        <div className="single-patner" >
                                            <img src={`img/partner/${partner.thumb}`} alt={`Partner organization logo - Mission Mind Organization`} />
                                        </div>
                                    </SwiperSlide>
                                )}
                            </Swiper>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Partner;