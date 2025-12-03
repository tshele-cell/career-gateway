import { Link } from 'react-router-dom';
import { GraduationCap, Building2, Briefcase, Users } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-8 h-8 text-blue-600" />
            <span className="text-xl text-gray-900">Destruction boy's Career guidance app</span>
          </div>
          <div className="flex gap-4">
            <Link
              to="/login"
              className="px-4 py-2 text-blue-600 hover:text-blue-700 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl text-gray-900 mb-6">
            Your Gateway to Education & Career Success
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Connect with higher learning institutions in Lesotho, apply for courses, and discover career opportunities all in one platform.
          </p>
          <Link
            to="/register"
            className="inline-block px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Get Started Today
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-20">
          <FeatureCard
            icon={<GraduationCap className="w-12 h-12 text-blue-600" />}
            title="Students"
            description="Discover institutions, apply for courses, and find your dream career path."
          />
          <FeatureCard
            icon={<Building2 className="w-12 h-12 text-green-600" />}
            title="Institutions"
            description="Manage admissions, publish courses, and connect with prospective students."
          />
          <FeatureCard
            icon={<Briefcase className="w-12 h-12 text-purple-600" />}
            title="Companies"
            description="Post job opportunities and find qualified graduates for your organization."
          />
          <FeatureCard
            icon={<Users className="w-12 h-12 text-orange-600" />}
            title="Administration"
            description="Oversee the platform, manage institutions, and monitor system activities."
          />
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl text-blue-600 mb-2">10+</div>
              <div className="text-gray-600">Higher Learning Institutions</div>
            </div>
            <div>
              <div className="text-4xl text-blue-600 mb-2">100+</div>
              <div className="text-gray-600">Available Courses</div>
            </div>
            <div>
              <div className="text-4xl text-blue-600 mb-2">50+</div>
              <div className="text-gray-600">Partner Companies</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl text-gray-900 text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Step number="1" title="Register" description="Create your account and complete your profile" />
          <Step number="2" title="Apply" description="Browse institutions and apply for courses" />
          <Step number="3" title="Connect" description="Get admitted and connect with employers" />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2025 Destruction boys. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function Step({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-xl text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
