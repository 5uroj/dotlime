import React from 'react';
import { Shield, Lock, Eye, Server } from 'lucide-react';

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
          How we handle your data at Dotlime. Last updated: {new Date().toLocaleDateString()}
        </p>
      </div>

      <div className="space-y-12">
        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-lime-100 dark:bg-lime-900/30 rounded-lg text-lime-600 dark:text-lime-400">
              <Shield size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Introduction</h2>
          </div>
          <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300">
            <p>
              At Dotlime ("we", "our", or "us"), we value your trust. This Privacy Policy explains how we collect, use, and protect your information when you use our website to share or read about failures and mistakes. By using Dotlime, you agree to the collection and use of information in accordance with this policy.
            </p>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-lime-100 dark:bg-lime-900/30 rounded-lg text-lime-600 dark:text-lime-400">
              <Eye size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Information We Collect</h2>
          </div>
          <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300">
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Account Information:</strong> When you register, we collect your username, email address, and authentication credentials.
              </li>
              <li>
                <strong>User Content:</strong> We collect the stories, failures, comments, and other content you post to the platform. 
                <span className="block mt-1 text-sm text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-2 rounded">
                  Note: Any personal information you include in your public posts (failures) will be visible to others. We encourage you to anonymize names of third parties in your stories.
                </span>
              </li>
              <li>
                <strong>Usage Data:</strong> We may collect information on how the service is accessed and used, such as your browser type, time spent on pages, and other diagnostic data.
              </li>
            </ul>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-lime-100 dark:bg-lime-900/30 rounded-lg text-lime-600 dark:text-lime-400">
              <Server size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">How We Use Your Data</h2>
          </div>
          <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300">
            <p>We use the collected data for various purposes:</p>
            <ul className="list-disc pl-5 space-y-2 mt-2">
              <li>To provide and maintain the Dotlime platform.</li>
              <li>To notify you about changes to our service.</li>
              <li>To allow you to participate in interactive features (sharing, commenting, upvoting).</li>
              <li>To provide customer support.</li>
              <li>To monitor the usage of the service to detect and prevent technical issues.</li>
            </ul>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-lime-100 dark:bg-lime-900/30 rounded-lg text-lime-600 dark:text-lime-400">
              <Lock size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Data Security</h2>
          </div>
          <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300">
            <p>
              The security of your data is important to us, but remember that no method of transmission over the Internet is 100% secure. While we strive to use commercially acceptable means to protect your Personal Data, we cannot guarantee its absolute security.
            </p>
          </div>
        </section>

        <section className="border-t border-slate-200 dark:border-slate-800 pt-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Contact Us</h2>
          <p className="text-slate-600 dark:text-slate-300">
            If you have any questions about this Privacy Policy, please contact us at <a href="mailto:privacy@dotli.me" className="text-lime-600 dark:text-lime-400 hover:underline">privacy@dotli.me</a>.
          </p>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPolicy;