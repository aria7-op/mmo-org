import React from 'react';
import { Item } from 'react-photoswipe-gallery';
import { getImageUrlFromObject } from '../../utils/apiUtils';

const SingleGalleryItem = ({ gallery }) => {
    // Handle both old static data format and new API format
    let imageUrl;
    let originalUrl;
    
    if (gallery.thumb) {
        // Old static data format
        imageUrl = `/img/gallery/${gallery.thumb}`;
        originalUrl = `/img/gallery/${gallery.thumb}`;
    } else {
        // New API format - get image from item.image or item.images array
        let imageObject = gallery.image;
        if (!imageObject && gallery.images && Array.isArray(gallery.images) && gallery.images.length > 0) {
            imageObject = gallery.images[0]; // Use first image from array
        }
        
        if (imageObject) {
            imageUrl = getImageUrlFromObject(imageObject);
            originalUrl = getImageUrlFromObject(imageObject);
        } else {
            // Fallback if no image
            return null;
        }
    }

    if (!imageUrl) {
        return null;
    }

    return (
        <>
            <div className="gallery-item" style={{ height: '300px', overflow: 'hidden' }}>
                <Item
                    original={originalUrl}
                    thumbnail={imageUrl}
                    width="428"
                    height="375"
                >
                    {({ ref, open }) => (
                        <img 
                            ref={ref} 
                            onClick={open} 
                            src={imageUrl}
                            alt={gallery.title?.en || gallery.title || 'Gallery image'}
                            loading="lazy"
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                display: 'block',
                                cursor: 'pointer'
                            }}
                        />
                    )}
                </Item>
            </div>
        </>
    );
};

export default SingleGalleryItem;