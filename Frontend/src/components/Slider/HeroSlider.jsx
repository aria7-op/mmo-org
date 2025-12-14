import React from 'react';
import SliderV1Data from '../../jsonData/SliderV1Data.json'
import SingleHeroSlider from './SingleHeroSlider';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Keyboard, Autoplay, Pagination } from 'swiper/modules';
import { useTranslation } from 'react-i18next';

const HeroSlider = () => {
    const { i18n } = useTranslation();
    
    return (
        <>
            <div className="slider">
                <div className="all-slide hero-slider">
                    <Swiper
                        key={i18n.language} // Force re-render on language change
                        modules={[Keyboard, Autoplay, Pagination]}
                        spaceBetween={10}
                        slidesPerView={1}
                        pagination={{
                            clickable: true,
                        }}
                        autoplay={{
                            delay: 2500,
                            stopOnLastSlide: false,
                            disableOnInteraction: false,
                        }}
                        loop={true}
                        keyboard={{
                            enabled: true,
                        }}
                        dir={i18n.language === 'dr' || i18n.language === 'ps' ? 'rtl' : 'ltr'}
                    >
                        {SliderV1Data.map(slider =>
                            <SwiperSlide key={slider.id}>
                                <SingleHeroSlider slider={slider} />
                            </SwiperSlide>
                        )}
                    </Swiper>
                </div>
            </div>
        </>
    );
};

export default HeroSlider;