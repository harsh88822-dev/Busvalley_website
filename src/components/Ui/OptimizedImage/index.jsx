import React from 'react';
import { getOptimizedUrl } from '../../../helpers/getOptimizedUrl';

const OptimizedImage = ({ src, alt, width, height, quality, className, style, ...props }) => {
  // We determine a sensible fallback width if not provided
  const targetWidth = width || 800;
  const optimizedSrc = getOptimizedUrl(src, targetWidth, quality || 80);
  
  return (
    <img
      src={optimizedSrc}
      alt={alt || "Image"}
      className={className}
      style={{ ...style, maxWidth: '100%', height: 'auto' }}
      loading="lazy"
      width={width}
      height={height}
      {...props}
    />
  );
};

export default OptimizedImage;
