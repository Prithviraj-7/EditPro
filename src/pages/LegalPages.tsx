interface LegalPageProps {
  page: 'privacy' | 'terms' | 'disclaimer';
  onNavigate: (path: string) => void;
}

export function LegalPages({ page, onNavigate }: LegalPageProps) {
  const updated = 'December 2026';

  if (page === 'privacy') {
    return (
      <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <p className="text-sm text-[#38BDF8]">Legal &amp; Transparency</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
          Privacy Policy
        </h1>
        <p className="mt-3 text-xs text-[#64748B]">Last updated · {updated}</p>

        <div className="mt-10 space-y-8 text-base leading-[1.75] text-[#CBD5E1]">
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-white">1. Information You Provide</h2>
            <p>
              When you submit the Contact Us form on EditPro, we collect your name, email address, selected service focus, optional scope preference, and project message. This data is used solely to review and reply to your inquiry and is never sold to third parties.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-white">2. Server Logs &amp; Security</h2>
            <p>
              Basic technical safeguards such as temporary rate-limiting counters may inspect IP headers in server memory to prevent automated spam on the contact form and sign-in routes.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-white">3. Cookies &amp; Future Advertising Disclosure</h2>
            <p>
              EditPro currently displays clearly labeled placeholder containers prepared for future third-party advertising integration (such as Adsterra) once eligibility and approval are completed. No third-party ad network scripts or tracking cookies are active during the placeholder phase.
            </p>
            <p>
              When third-party advertising is enabled in the future, advertising partners may use cookies or similar browser identifiers according to their own privacy policies to deliver relevant ads and prevent invalid traffic. This policy will be updated with specific partner disclosures prior to activating any live ad script.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-white">4. Your Choices &amp; Deletion Requests</h2>
            <p>
              You may request correction or deletion of any inquiry submitted through the contact form by emailing{' '}
              <span className="text-white">asusinhaasusinha898@gmail.com</span> or sending a message via the{' '}
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="text-[#38BDF8] underline underline-offset-4 hover:text-white cursor-pointer"
              >
                Contact page
              </button>
              .
            </p>
          </section>
        </div>
      </article>
    );
  }

  if (page === 'terms') {
    return (
      <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <p className="text-sm text-[#38BDF8]">Legal &amp; Transparency</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
          Terms and Conditions
        </h1>
        <p className="mt-3 text-xs text-[#64748B]">Last updated · {updated}</p>

        <div className="mt-10 space-y-8 text-base leading-[1.75] text-[#CBD5E1]">
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-white">1. Acceptance of Terms</h2>
            <p>
              By accessing or browsing EditPro, you agree to use this website lawfully and in accordance with these terms. If you do not agree, please discontinue use of the site.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-white">2. Portfolio Content &amp; Intellectual Property</h2>
            <p>
              Original case study write-ups, visual layouts, tutorials, and editing guides published on EditPro are owned by the creator behind EditPro unless otherwise attributed. You may read and apply the free tutorials in your own creative work, but you may not republish full articles or redistribute portfolio visuals as your own work without permission.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-white">3. Service Inquiries &amp; Agreements</h2>
            <p>
              Submitting an inquiry via the Contact Us page does not create a binding client contract. Project scope, pricing, delivery schedules, and revision terms are confirmed individually in writing prior to starting paid work.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-white">4. Advertising Placement Standards</h2>
            <p>
              Where advertising containers are enabled, EditPro keeps placements clearly separated from navigation, buttons, and reading content. Visitors are never required to click advertisements to view portfolio pieces or free resources.
            </p>
          </section>
        </div>
      </article>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
      <p className="text-sm text-[#38BDF8]">Legal &amp; Transparency</p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
        Disclaimer
      </h1>
      <p className="mt-3 text-xs text-[#64748B]">Last updated · {updated}</p>

      <div className="mt-10 space-y-8 text-base leading-[1.75] text-[#CBD5E1]">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-white">1. Independent Creative Work</h2>
          <p>
            EditPro is an independent solo freelance portfolio. References to third-party software (such as DaVinci Resolve, Adobe Premiere Pro, After Effects, Photoshop, or Figma) are purely descriptive of tools used in workflows and do not imply endorsement, sponsorship, or partnership.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-white">2. Educational Resources &amp; Results</h2>
          <p>
            Free editing resources, thumbnail design guides, and blog tutorials are provided for general educational purposes. Creative performance outcomes—including audience retention, click-through rates, or ad conversions—depend on content quality, topic demand, and audience behavior and cannot be guaranteed.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-white">3. Copyright Notice</h2>
          <p>
            All concept studies and illustrative portfolio visuals featured on EditPro are presented for portfolio demonstration. If you believe any material appearing on this site infringes your copyright, please contact{' '}
            <span className="text-white">asusinhaasusinha898@gmail.com</span> with details so it can be reviewed promptly.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-white">4. Advertising Disclosure</h2>
          <p>
            Advertisement containers rendered across EditPro are reserved placeholder slots for potential future monetization with approved networks such as Adsterra. Any future sponsored placements or advertisements will remain clearly labeled as &ldquo;Advertisement.&rdquo;
          </p>
        </section>
      </div>
    </article>
  );
}
