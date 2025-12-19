import React from 'react';
import { Gavel, AlertCircle, FileText, UserCheck } from 'lucide-react';

const TermsOfService: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
          The rules for sharing and learning on Dotlime. Last updated: {new Date().toLocaleDateString()}
        </p>
      </div>

      <div className="space-y-12">
        
        <div className="bg-amber-50 dark:bg-amber-900/10 border-l-4 border-amber-500 p-4 rounded-r-lg">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-medium text-amber-800 dark:text-amber-200">Disclaimer: "Do Not Try Like Me"</h3>
              <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">
                The content on Dotlime consists of personal anecdotes of failure. These are for educational and entertainment purposes only. Dotlime is not responsible for any actions you take based on content found on this website. 
              </p>
            </div>
          </div>
        </div>

        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-lime-100 dark:bg-lime-900/30 rounded-lg text-lime-600 dark:text-lime-400">
              <Gavel size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">1. Acceptance of Terms</h2>
          </div>
          <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300">
            <p>
              By accessing and using Dotlime ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. In addition, when using this Service, you shall be subject to any posted guidelines or rules applicable to such services.
            </p>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-lime-100 dark:bg-lime-900/30 rounded-lg text-lime-600 dark:text-lime-400">
              <UserCheck size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">2. User Conduct</h2>
          </div>
          <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300">
            <p>You agree that you will not use the Service to:</p>
            <ul className="list-disc pl-5 space-y-2 mt-2">
              <li>Upload or share content that is unlawful, harmful, threatening, abusive, harassing, defamatory, vulgar, or invasive of another's privacy.</li>
              <li>Impersonate any person or entity or falsely state your affiliation with a person or entity.</li>
              <li>Share "failures" that promote illegal acts or dangerous behavior without clear educational context and warnings.</li>
              <li>Share content that infringes on any patent, trademark, trade secret, copyright, or other proprietary rights.</li>
            </ul>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-lime-100 dark:bg-lime-900/30 rounded-lg text-lime-600 dark:text-lime-400">
              <FileText size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">3. Content Ownership & License</h2>
          </div>
          <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300">
            <p>
              You retain all ownership rights to the content you post on Dotlime. However, by posting content, you grant Dotlime a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, adapt, publish, translate, and display such content on our platform for the purpose of operating and promoting the Service.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">4. Termination</h2>
          <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300">
            <p>
              We may terminate or suspend your access to our Service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">5. Limitation of Liability</h2>
          <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300">
            <p>
              In no event shall Dotlime, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.
            </p>
          </div>
        </section>

        <section className="border-t border-slate-200 dark:border-slate-800 pt-8">
          <p className="text-slate-600 dark:text-slate-300">
            If you have questions regarding these Terms, please contact us at <a href="mailto:legal@dotli.me" className="text-lime-600 dark:text-lime-400 hover:underline">legal@dotli.me</a>.
          </p>
        </section>
      </div>
    </div>
  );
};

export default TermsOfService;