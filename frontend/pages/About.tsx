import React from 'react';
import { Lightbulb, Shield, TrendingUp, Users, Heart, Share2 } from 'lucide-react';

const About: React.FC = () => {
  return (
    <div className="bg-white dark:bg-slate-950">
      {/* Hero Section */}
      <div className="relative isolate overflow-hidden px-6 py-24 sm:py-32 lg:px-8">
         <div className="absolute inset-0 -z-10 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.lime.100),white)] dark:bg-[radial-gradient(45rem_50rem_at_top,theme(colors.lime.900),theme(colors.slate.950))] opacity-20" />
         <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-6xl">About Dotlime</h2>
            <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-300">
               The full meaning: <span className="text-lime-600 dark:text-lime-400 font-bold">"DOnot Try LIke Me"</span>.
               We are a platform dedicated to the honest sharing of failures, mistakes, and the hard-earned lessons that come with them.
            </p>
         </div>
      </div>

      {/* Mission Section */}
      <div className="mx-auto max-w-7xl px-6 lg:px-8 mb-20">
        <div className="mx-auto max-w-2xl lg:mx-0">
           <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Our Mission</h2>
           <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-300">
             In a world obsessed with highlight reels and overnight success stories, Dotlime stands as a sanctuary for reality. We believe that failure is not the opposite of success, but a part of it. By sharing what <em>didn't</em> work, we help others save time, money, and heartache.
           </p>
        </div>
      </div>

      {/* Features Grid */}
      <div className="mx-auto max-w-7xl px-6 lg:px-8 mb-24">
        <div className="mx-auto max-w-2xl lg:text-center">
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Key Features
          </p>
          <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-400">
            Everything you need to turn setbacks into comebacks.
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
             
             {/* Feature 1 */}
             <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-slate-900 dark:text-white">
                  <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-lime-600">
                    <Lightbulb className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  Real World Wisdom
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-slate-600 dark:text-slate-400">
                  <p className="flex-auto">Access a database of verified mistakes from entrepreneurs, developers, and creators. Learn what pitfalls to avoid before you even start.</p>
                </dd>
             </div>

             {/* Feature 2 */}
             <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-slate-900 dark:text-white">
                  <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-lime-600">
                    <Shield className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  Safe & Anonymous
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-slate-600 dark:text-slate-400">
                  <p className="flex-auto">Share your story anonymously if you prefer. Our community guidelines ensure constructive feedback and zero toxicity. No judgment, just learning.</p>
                </dd>
             </div>

             {/* Feature 3 */}
             <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-slate-900 dark:text-white">
                  <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-lime-600">
                    <TrendingUp className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  Accelerated Growth
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-slate-600 dark:text-slate-400">
                  <p className="flex-auto">"Smart people learn from their mistakes. Wise people learn from the mistakes of others." Accelerate your learning curve by examining the data of failure.</p>
                </dd>
             </div>

             {/* Feature 4 */}
             <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-slate-900 dark:text-white">
                  <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-lime-600">
                    <Share2 className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  Contribute Easily
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-slate-600 dark:text-slate-400">
                  <p className="flex-auto">Our streamlined submission process makes it easy to document your experience, tag relevant categories, and provide "retroactive advice" to your past self.</p>
                </dd>
             </div>

             {/* Feature 5 */}
             <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-slate-900 dark:text-white">
                  <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-lime-600">
                    <Users className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  Community Driven
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-slate-600 dark:text-slate-400">
                  <p className="flex-auto">Upvote the most helpful insights, discuss alternative solutions in comments, and build a reputation as someone who helps others grow.</p>
                </dd>
             </div>

             {/* Feature 6 */}
             <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-slate-900 dark:text-white">
                  <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-lime-600">
                    <Heart className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  Empathy First
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-slate-600 dark:text-slate-400">
                  <p className="flex-auto">We foster a culture where vulnerability is a strength. Connect with others who have walked the same rocky path.</p>
                </dd>
             </div>
          </dl>
        </div>
      </div>
    </div>
  );
};

export default About;