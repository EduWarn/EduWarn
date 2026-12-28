import React from 'react';
import { Helmet } from 'react-helmet-async';

const SITE_URL = 'https://www.eduwarnnepal.com';
const DEFAULT_IMAGE = SITE_URL + '/team-members/eduwarn-logo.jpeg';

interface SEOProps {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  keywords?: string;
  noindex?: boolean;
}

const SEO: React.FC<SEOProps> = ({
  title,
  description,
  path,
  image = DEFAULT_IMAGE,
  type = 'website',
  jsonLd,
  keywords,
  noindex = false,
}) => {
  const cleanPath = path.split('?')[0].split('#')[0];
  const canonicalPath = cleanPath.startsWith('/') ? cleanPath : '/' + cleanPath;
  const url = SITE_URL + canonicalPath;
  const schemas = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
  const normalizedDescription = description.trim().replace(/\\s+/g, ' ');
  const metaDescription = normalizedDescription.length > 160
    ? normalizedDescription.slice(0, 157).replace(/\\s+\\S*$/, '') + '...'
    : normalizedDescription;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={metaDescription} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content="EduWarn Nepal" />
      <meta property="og:locale" content="en_NP" />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content="EduWarn Nepal educational learning platform" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content="EduWarn Nepal educational learning platform" />
      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json">{JSON.stringify(schema).replace(/<\//g, '<\\/') }</script>
      ))}
    </Helmet>
  );
};

export default SEO;
