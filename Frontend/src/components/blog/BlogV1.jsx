import React, { useEffect, useRef, useState } from 'react';
import BlogGalleryData from '../../jsonData/BlogGalleryData'
import Isotope from 'isotope-layout';
import SingleBlogV1 from './SingleBlogV1';
import imagesLoaded from 'imagesloaded';
import { useTranslation } from 'react-i18next';

const BlogV1 = () => {
	const { t, i18n } = useTranslation();
	const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
	const galleryRef = useRef(null);
	const [filter, setFilter] = useState("*")

	useEffect(() => {
		const iso = new Isotope(galleryRef.current, {
			itemSelector: '.blog-gallery-item',
			layoutMode: 'masonry',
			filter: filter,
			transitionDuration: '0.5s',
		});

		const handleImagesLoaded = () => {
			iso.layout();
		};

		imagesLoaded(galleryRef.current).on('progress', handleImagesLoaded);

		return () => {
			iso.destroy();
		};
	}, [filter, i18n.language]);

	const handleFilterChange = (newFilter) => {
		setFilter(newFilter);
	};

	useEffect(() => {
		handleFilterChange('*');
	}, []);

	return (
		<>
			<div className={`home-blog-sec pt-120 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
				<div className="container">
					<div className="row">
						<div className="col-md-12">
							<div className={`sec-title ${isRTL ? 'rtl-direction' : ''}`}>
								<h1>{t('homepage.blog.title')}</h1>
								<div className="border-shape"></div>
								<p>{t('homepage.blog.description')} <span>{t('homepage.blog.impact')}</span></p>
							</div>
						</div>
					</div>
					<div className="row">
						<div className="col-md-12">
							<ul className={`blog-grid-filter ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
								<li className={filter === '*' ? 'active' : ''} onClick={() => handleFilterChange('*')}>{t('homepage.blog.filters.all')}</li>
								<li className={filter === '.top-news, .others' ? 'active' : ''} onClick={() => handleFilterChange('.top-news, .others')} >{t('homepage.blog.filters.topNews')}</li>
								<li className={filter === '.top-news, .latest-news' ? 'active' : ''} onClick={() => handleFilterChange('.top-news, .latest-news')} >{t('homepage.blog.filters.latestNews')}</li>
								<li className={filter === '.top-news, .event-news' ? 'active' : ''} onClick={() => handleFilterChange('.top-news, .event-news')} >{t('homepage.blog.filters.eventNews')}</li>
								<li className={filter === '.others' ? 'active' : ''} onClick={() => handleFilterChange('.others')} >{t('homepage.blog.filters.others')}</li>
							</ul>
							<div className="blog-grid">
								<div className="row" ref={galleryRef}>
									{BlogGalleryData.map(blog =>
										<div className={`col-6 col-sm-4 blog-gallery-item ${blog.category}`} key={blog.id}>
											<SingleBlogV1 blog={blog} />
										</div>
									)}
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default BlogV1;