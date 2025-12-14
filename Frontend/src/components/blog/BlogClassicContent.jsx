import React from 'react';
import CustomPagination from '../others/CustomPagination';
import SearchWidget from '../others/SearchWidget';
import CategoriesWidget from '../widgets/CategoriesWidget';
import BlogV1Data from '../../jsonData/BlogV1Data.json'
import TagsWidget from '../widgets/TagsWidget';
import RecentPostWidget from '../widgets/RecentPostWidget';
import SingleBlogPost from './SingleBlogPost';

const BlogClassicContent = () => {
    return (
        <>
            <div className="blog-classic-sec pt-120">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-8 col-12">
                            {BlogV1Data.map(blog =>
                                <SingleBlogPost blog={blog} key={blog.id} />
                            )}
                            <CustomPagination />
                        </div>
                        <div className="col-lg-4 col-12">
                            <div className="sidebar">
                                <SearchWidget />
                                <CategoriesWidget />
                                <RecentPostWidget />
                                <TagsWidget />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default BlogClassicContent;