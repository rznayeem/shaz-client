'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react';
import { toast } from 'sonner';
import Container from '@/components/global/Container';
import { submitContactFormAction } from '@/actions/contactActions';
import { trackLeadSubmission, trackContactClick } from '@/lib/gtm';
import { STORE_CONTACT } from '@/constant/CONTACT';

function ContactContent() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.message) {
      toast.error('Please fill in your name, phone number, and message.');
      return;
    }

    // Basic phone validation for BD numbers
    const cleanPhone = formData.phone.replace(/[\s-]/g, '');
    if (
      cleanPhone.length < 11 ||
      !cleanPhone.match(/^(\+?880|0)?1[3-9]\d{8}$/)
    ) {
      toast.error(
        'Please enter a valid Bangladesh phone number (e.g. 01XXXXXXXXX).',
      );
      return;
    }

    if (formData.message.trim().length < 10) {
      toast.error(
        'Please write a more detailed message (at least 10 characters).',
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitContactFormAction({
        name: formData.name.trim(),
        phone: cleanPhone,
        email: formData.email.trim() || undefined,
        subject: formData.subject.trim() || undefined,
        message: formData.message.trim(),
      });

      if (result.success) {
        trackLeadSubmission({
          formName: 'contact_page_form',
          name: formData.name.trim(),
          phone: cleanPhone,
          subject: formData.subject.trim() || undefined,
        });
        setIsSubmitted(true);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Something went wrong. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-neutral-50/60 min-h-screen py-37">
      <Container>
        {/* Page Header */}
        <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
          <span className="text-xs uppercase tracking-widest text-[#54231F] font-bold">
            Customer Support
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 mt-2">
            Get in Touch With Us
          </h1>
          <p className="mt-3 text-sm sm:text-base text-neutral-600 leading-relaxed">
            Have questions about your order, shawl dimensions, or product
            availability? We are here to help you every day.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-6xl mx-auto">
          {/* Left Column (5 cols): Contact Cards */}
          <div className="lg:col-span-5 space-y-4">
            {/* Phone */}
            <a
              href={STORE_CONTACT.telHref}
              onClick={() =>
                trackContactClick({
                  method: 'phone',
                  location: 'contact_page_card',
                })
              }
              className="group block p-5 bg-white rounded-2xl border border-neutral-200/80 shadow-xs hover:border-[#54231F]/40 hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#F5F1E8] text-[#54231F] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Phone size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">
                    Phone Support
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Direct hotline for instant orders & queries
                  </p>
                  <p className="text-sm font-bold text-[#54231F] mt-2 font-mono">
                    {STORE_CONTACT.phoneLocal}
                  </p>
                </div>
              </div>
            </a>

            {/* Email */}
            <a
              href="mailto:shazbd@gmail.com"
              className="group block p-5 bg-white rounded-2xl border border-neutral-200/80 shadow-xs hover:border-[#54231F]/40 hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Mail size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">
                    Email Inquiries
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    For corporate or partnership queries
                  </p>
                  <p className="text-sm font-medium text-neutral-800 mt-2">
                    shazbd@gmail.com
                  </p>
                </div>
              </div>
            </a>

            {/* Address */}
            <div className="p-5 bg-white rounded-2xl border border-neutral-200/80 shadow-xs">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">
                    Store & Office
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Dhaka, Bangladesh
                  </p>
                  <Link
                    href="https://maps.app.goo.gl/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs font-semibold text-[#54231F] hover:underline mt-2"
                  >
                    View on Google Maps →
                  </Link>
                </div>
              </div>
            </div>

            {/* Hours */}
            <div className="p-5 bg-white rounded-2xl border border-neutral-200/80 shadow-xs">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Clock size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">
                    Operating Hours
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Saturday – Friday (7 days a week)
                  </p>
                  <p className="text-xs font-medium text-neutral-700 mt-1.5">
                    10:00 AM – 10:00 PM BST
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (7 cols): Contact Form */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-neutral-200/80 shadow-xs">
            {isSubmitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={32} />
                </div>
                <h2 className="text-xl font-bold text-neutral-900">
                  Thank You!
                </h2>
                <p className="text-sm text-neutral-600 max-w-md mx-auto">
                  Your message has been sent successfully. One of our support
                  representatives will get in touch with you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setFormData({
                      name: '',
                      email: '',
                      phone: '',
                      subject: '',
                      message: '',
                    });
                  }}
                  className="mt-4 px-5 py-2 text-xs font-semibold text-neutral-700 border border-neutral-200 rounded-xl hover:bg-neutral-50 transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-neutral-100">
                  <MessageSquare className="w-4 h-4 text-[#54231F]" />
                  <h2 className="text-base font-bold text-neutral-900">
                    Send Us a Direct Message
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Your Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tanvir Ahmed"
                      value={formData.name}
                      onChange={e =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#54231F]/30 focus:border-[#54231F]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="01XXXXXXXXX"
                      value={formData.phone}
                      onChange={e =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#54231F]/30 focus:border-[#54231F]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={e =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#54231F]/30 focus:border-[#54231F]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Subject / Order ID
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Order #SHZ-20261003-1234"
                      value={formData.subject}
                      onChange={e =>
                        setFormData({ ...formData, subject: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#54231F]/30 focus:border-[#54231F]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Your Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Tell us how we can help you..."
                    value={formData.message}
                    onChange={e =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#54231F]/30 focus:border-[#54231F]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#54231F] hover:bg-[#3D1815] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    'Sending...'
                  ) : (
                    <>
                      <Send size={14} /> Send Message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-neutral-50/60 min-h-screen py-10 md:py-37 flex items-center justify-center">
          <div className="h-10 w-32 bg-gray-200/60 rounded-full animate-pulse" />
        </div>
      }
    >
      <ContactContent />
    </Suspense>
  );
}
