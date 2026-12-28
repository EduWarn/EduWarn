import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { MapPin, Phone, Mail, Clock, Send, MessageSquare } from 'lucide-react';
import { submitContactForm, ContactFormData } from '../utils/contactHelpers';
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import { sanitizeInput, validateEmail, validatePhone, rateLimit } from '@/utils/security';
import { useSectionContent } from '@/hooks/useSectionContent';
import { Skeleton } from '@/components/ui/skeleton';

const CONTACT_EMAIL = 'team.eduwarn@gmail.com';

const Contact = () => {
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || '';
  const [formData, setFormData] = useState<ContactFormData>({
    fullName: '', email: '', phone: '', subject: initialSubject, message: '', whatsappOptIn: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: contactContent, isLoading: contentLoading } = useSectionContent('contact_info_content');
  const info = contactContent?.content as {
    address?: string; address_detail?: string; phone?: string; whatsapp?: string;
    email?: string; support_email?: string; office_hours_weekday?: string;
    office_hours_weekend?: string; map_embed_url?: string;
  } | undefined;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const clientId = formData.email || 'anonymous';
    if (!rateLimit.canAttempt(`contact_${clientId}`, 3, 60 * 60 * 1000)) {
      toast.error('Too many contact form submissions. Please try again later.');
      setIsSubmitting(false);
      return;
    }
    const sanitizedData = {
      ...formData,
      fullName: sanitizeInput(formData.fullName), email: sanitizeInput(formData.email),
      phone: sanitizeInput(formData.phone), subject: sanitizeInput(formData.subject),
      message: sanitizeInput(formData.message)
    };
    if (!validateEmail(sanitizedData.email)) { toast.error('Please enter a valid email address.'); setIsSubmitting(false); return; }
    if (!validatePhone(sanitizedData.phone)) { toast.error('Please enter a valid phone number.'); setIsSubmitting(false); return; }
    try {
      await submitContactForm(sanitizedData);
      setFormData({ fullName: '', email: '', phone: '', subject: initialSubject, message: '', whatsappOptIn: false });
    } catch (error) {
      if (import.meta.env.DEV) console.error("Form submission failed:", error);
    } finally { setIsSubmitting(false); }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>Contact EduWarn Nepal | Team & Support</title>
        <meta name="description" content="Contact the EduWarn Nepal team about courses, learning resources, corrections, partnerships and technical support." />
        <link rel="canonical" href="https://www.eduwarnnepal.com/contact" />
        <meta property="og:title" content="Contact EduWarn Nepal" />
        <meta property="og:description" content="Reach the EduWarn team for learning support and collaboration." />
        <meta property="og:url" content="https://www.eduwarnnepal.com/contact" />
      </Helmet>
      <Navbar />
      <div className="bg-[#171B2A] text-white py-14 md:py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Contact EduWarn</h1>
          <p className="text-lg max-w-2xl">Send a message about learning resources, corrections, contributions or institutional collaboration.</p>
        </div>
      </div>

      <div className="flex-grow py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="bg-card rounded-xl shadow-lg overflow-hidden border">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="relative overflow-hidden p-8 md:p-12 bg-[#171B2A] text-white"><div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full border-[24px] border-[#8DCBC0]/15"/>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#8DCBC0]">A direct line to the team</p><h2 className="text-2xl font-bold mb-6">Contact information</h2>
                {contentLoading ? (
                  <div className="space-y-6">{[1,2,3,4].map(i => <Skeleton key={i} className="h-16 w-full bg-white/20" />)}</div>
                ) : (
                  <div className="space-y-6">
                    {(CONTACT_EMAIL || info?.email) && (
                      <div className="flex items-start">
                        <Mail size={22} className="mr-4 mt-0.5 flex-shrink-0" />
                        <div><h3 className="font-semibold mb-1">Email</h3><a href={'mailto:' + CONTACT_EMAIL} className="break-all text-white/90 underline-offset-4 hover:underline">{CONTACT_EMAIL}</a></div>
                      </div>
                    )}
                    {info?.support_email && info.support_email !== CONTACT_EMAIL && (
                      <div className="flex items-start">
                        <Mail size={22} className="mr-4 mt-0.5 flex-shrink-0" />
                        <div><h3 className="font-semibold mb-1">Support email</h3><a href={'mailto:' + info.support_email} className="break-all text-white/90 underline-offset-4 hover:underline">{info.support_email}</a></div>
                      </div>
                    )}
                    {(info?.phone || info?.whatsapp) && (
                      <div className="flex items-start">
                        <Phone size={22} className="mr-4 mt-0.5 flex-shrink-0" />
                        <div>
                          <h3 className="font-semibold mb-1">Telephone</h3>
                          {info?.phone && <a href={'tel:' + info.phone} className="block text-white/90 underline-offset-4 hover:underline">{info.phone}</a>}
                          {info?.whatsapp && <a href={'https://wa.me/' + info.whatsapp.replace(/[^0-9]/g, '')} target="_blank" rel="noreferrer" className="mt-1 block text-sm text-white/80 underline-offset-4 hover:underline">WhatsApp</a>}
                        </div>
                      </div>
                    )}
                    {(info?.address || info?.address_detail) && (
                      <div className="flex items-start">
                        <MapPin size={22} className="mr-4 mt-0.5 flex-shrink-0" />
                        <div><h3 className="font-semibold mb-1">Location</h3><p className="text-white/90">{[info.address, info.address_detail].filter(Boolean).join(', ')}</p></div>
                      </div>
                    )}
                    {(info?.office_hours_weekday || info?.office_hours_weekend) && (
                      <div className="flex items-start">
                        <Clock size={22} className="mr-4 mt-0.5 flex-shrink-0" />
                        <div><h3 className="font-semibold mb-1">Contact hours</h3>{info?.office_hours_weekday && <p className="text-white/90">{info.office_hours_weekday}</p>}{info?.office_hours_weekend && <p className="text-white/90">{info.office_hours_weekend}</p>}</div>
                      </div>
                    )}
                    {!CONTACT_EMAIL && !info?.support_email && !info?.phone && !info?.whatsapp && !info?.address && !info?.address_detail && (
                      <div className="rounded-xl border border-white/20 bg-white/5 p-4">
                        <h3 className="font-semibold">Use the message form</h3>
                        <p className="mt-2 text-sm leading-6 text-white/75">EduWarn is currently displaying only verified contact details. Send a message using the form and include the best way to reach you.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="p-8 md:p-12">
                <h2 className="text-2xl font-bold text-foreground mb-6">Send Us a Message</h2>
                <form id="contact-message" className="space-y-4" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label htmlFor="fullName" className="block text-sm font-medium text-muted-foreground mb-1">Full Name</label><input type="text" id="fullName" name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="Your full name" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background" required /></div>
                    <div><label htmlFor="email" className="block text-sm font-medium text-muted-foreground mb-1">Email Address</label><input type="email" id="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="Your email address" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background" required /></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label htmlFor="phone" className="block text-sm font-medium text-muted-foreground mb-1">Phone Number</label><input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="Your phone number" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background" required /></div>
                    <div><label htmlFor="subject" className="block text-sm font-medium text-muted-foreground mb-1">Subject</label><select id="subject" name="subject" value={formData.subject} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background" required><option value="">Select an option</option>{initialSubject && !['inquiry', 'admission', 'courses', 'feedback', 'support', 'program'].includes(initialSubject) && <option value={initialSubject}>{initialSubject}</option>}<option value="inquiry">General Inquiry</option><option value="admission">Admission Information</option><option value="courses">Course Details</option><option value="feedback">Feedback</option><option value="support">Technical Support</option><option value="program">Program inquiry</option></select></div>
                  </div>
                  <div><label htmlFor="message" className="block text-sm font-medium text-muted-foreground mb-1">Message</label><textarea id="message" name="message" value={formData.message} onChange={handleInputChange} rows={5} placeholder="Your message..." className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background" required></textarea></div>
                  <button type="submit" className="btn-primary flex items-center justify-center gap-2" disabled={isSubmitting}><Send size={18} />{isSubmitting ? 'Sending...' : 'Send Message'}</button>
                </form>
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-border bg-card p-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary/10"><MessageSquare size={25} className="text-secondary" /></div>
              <h3 className="text-lg font-semibold mb-2">General questions</h3>
              <p className="mb-4 text-sm leading-6 text-muted-foreground">Ask about the learning library, report an issue or suggest a topic.</p>
              <a href="#contact-message" className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90">Send a message</a>
            </div>
            <div className="rounded-xl border border-border bg-card p-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary/10"><Phone size={25} className="text-secondary" /></div>
              <h3 className="text-lg font-semibold mb-2">Contribute or review</h3>
              <p className="mb-4 text-sm leading-6 text-muted-foreground">Educators and subject specialists can discuss contributing or reviewing resources.</p>
              <Link to="/partnership" className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-semibold text-secondary hover:bg-subtle">Explore collaboration</Link>
            </div>
            <div className="rounded-xl border border-border bg-card p-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary/10"><MessageSquare size={25} className="text-secondary" /></div>
              <h3 className="text-lg font-semibold mb-2">Explore first</h3>
              <p className="mb-4 text-sm leading-6 text-muted-foreground">Browse public learning resources before creating an account.</p>
              <Link to="/library" className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-semibold text-secondary hover:bg-subtle">Open the library</Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Contact;
