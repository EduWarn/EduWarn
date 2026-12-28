import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '@/components/SEO';

const TermsOfService = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <SEO title="Terms of Service | EduWarn Nepal" description="Read the terms that apply when you access EduWarn Nepal courses, resources, articles and other website services." path="/terms" keywords="EduWarn Nepal terms of service, website terms, learning platform terms"/>
      <Navbar />
      
      <main className="flex-grow bg-background py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="text-3xl md:text-4xl font-bold text-primary mb-8">Terms of Service</h1>
          
          <div className="bg-card rounded-lg shadow-md p-6 md:p-8 space-y-6 border">
            <section>
              <h2 className="text-xl font-bold text-primary mb-3">Introduction</h2>
              <p className="text-muted-foreground">Last updated: February 27, 2026</p>
              <p className="text-muted-foreground mt-3">
                These Terms of Service ("Terms") govern your access to and use of the services, including our website, provided by EduWarn Nepal ("we," "our," or "us").
              </p>
              <p className="text-muted-foreground mt-3">
                By accessing or using our services, you agree to be bound by these Terms.
              </p>
            </section>
            
            <section>
              <h2 className="text-xl font-bold text-primary mb-3">Use of Services</h2>
              <p className="text-muted-foreground">You may use our services only as permitted by these Terms and any applicable laws.</p>
              <ul className="list-disc pl-6 mt-2 text-muted-foreground">
                <li>Do not use our services in any way that could damage or impair them</li>
                <li>Do not attempt to gain unauthorized access to our services</li>
                <li>Do not violate the intellectual property rights of others</li>
                <li>Do not use our services for any illegal purpose</li>
              </ul>
            </section>
            
            <section>
              <h2 className="text-xl font-bold text-primary mb-3">Free Access and Community Use</h2>
              <p className="text-muted-foreground">
                Many of our learning resources are available free of charge. You may use our public courses and study materials for personal learning, provided you follow our community guidelines and do not misuse the platform.
              </p>
            </section>
            
            <section>
              <h2 className="text-xl font-bold text-primary mb-3">Governing Law</h2>
              <p className="text-muted-foreground">
                These Terms shall be governed by and construed in accordance with the laws of Nepal.
              </p>
            </section>
            
            <section>
              <h2 className="text-xl font-bold text-primary mb-3">Contact Us</h2>
              <p className="text-muted-foreground mt-2">
                Email: hello@eduwarnnepal.com<br />
                Phone: +977-9800000000
              </p>
            </section>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default TermsOfService;
