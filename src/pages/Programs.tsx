import React from 'react';
import SEO from '@/components/SEO';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, CalendarDays } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { usePrograms } from '@/hooks/usePrograms';

const Programs: React.FC = () => {
  const { data: programs = [], isLoading } = usePrograms();

  return (
    <div className="min-h-screen flex flex-col">
      <SEO title="Educational Programs & Events | EduWarn Nepal" description="Explore EduWarn Nepal workshops, learning events and educational programs that take ideas beyond the page." path="/programs" keywords="educational programs Nepal, workshops Nepal, student learning events, EduWarn programs" jsonLd={{"@context":"https://schema.org","@type":"CollectionPage","name":"EduWarn Nepal Programs","description":"Workshops, learning events and educational programs.","url":"https://www.eduwarnnepal.com/programs"}}/>

      <Navbar />

      <main className="flex-1">
        <section className="border-b border-[#E5E2DB] bg-[#F4F1EA] py-14 md:py-20"><div className="container mx-auto grid max-w-7xl items-end gap-8 px-5 sm:px-8 md:grid-cols-[1fr_.8fr]"><div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#5865E8]">Programs & events</p><h1 className="mt-4 max-w-3xl font-heading text-5xl font-extrabold leading-[.98] tracking-[-.07em] text-[#171B2A] md:text-7xl">Learning,<br/>put into practice.</h1></div><p className="max-w-lg text-lg leading-8 text-[#707785] md:justify-self-end">Workshops, learning events and shared experiences that take ideas beyond the page.</p></div></section>

        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-96 bg-card rounded-xl animate-pulse" />
                ))}
              </div>
            ) : programs.length === 0 ? (
              <div className="max-w-md mx-auto text-center py-20">
                <CalendarDays className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                <h2 className="text-2xl font-bold text-primary mb-2">No programs yet</h2>
                <p className="text-muted-foreground mb-6">
                  We're planning new bootcamps and events. Reach out to be the first to know.
                </p>
                <Button asChild>
                  <Link to="/contact">Contact Us</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {programs.map((p) => (
                  <article
                    key={p.id}
                    className="bg-card rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all border flex flex-col"
                  >
                    <div className="relative aspect-video overflow-hidden bg-muted">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.title} loading="lazy" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <CalendarDays size={48} />
                        </div>
                      )}
                      <span className="absolute top-3 left-3 bg-secondary text-secondary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                        {p.type}
                      </span>
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <h2 className="text-xl font-bold text-primary mb-2">{p.title}</h2>
                      <p className="text-muted-foreground mb-4 whitespace-pre-line">{p.description}</p>

                      <div className="mt-auto space-y-2 text-sm text-muted-foreground mb-4">
                        {p.date && <div className="flex items-center gap-2"><Calendar size={16} className="text-secondary" /> {p.date}</div>}
                        {p.location && <div className="flex items-center gap-2"><MapPin size={16} className="text-secondary" /> {p.location}</div>}
                      </div>

                      <Button asChild className="w-full">
                        <Link to={`/contact?subject=${encodeURIComponent('Program inquiry: ' + p.title)}`}>
                          Register / Inquire
                        </Link>
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Programs;
